import { paginationOptsValidator } from 'convex/server'
import { v } from 'convex/values'
import {
  createThread,
  listUIMessages,
  saveMessage,
  syncStreams,
  vStreamArgs,
} from '@convex-dev/agent'
import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from './_generated/server'
import { components, internal } from './_generated/api'
import { SYSTEM_PROMPTS, createChatAgent } from './agent'

// Hardcoded user ID for now - will be replaced with real auth later
const USER_ID = 'user_krister'

// Create a new thread
export const createNewThread = mutation({
  args: {},
  handler: async (ctx) => {
    const threadId = await createThread(ctx, components.agent, {
      userId: USER_ID,
    })
    return { threadId }
  },
})

// List all threads for the current user
export const listThreads = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const result = await ctx.runQuery(
      components.agent.threads.listThreadsByUserId,
      {
        userId: USER_ID,
        paginationOpts: args.paginationOpts,
      },
    )
    return result
  },
})

// Get thread metadata
export const getThread = query({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }) => {
    const thread = await ctx.runQuery(components.agent.threads.getThread, {
      threadId,
    })
    return thread
  },
})

// Update thread title
export const updateThreadTitle = mutation({
  args: {
    threadId: v.string(),
    title: v.string(),
  },
  handler: async (ctx, { threadId, title }) => {
    await ctx.runMutation(components.agent.threads.updateThread, {
      threadId,
      patch: { title },
    })
  },
})

// Delete thread and all messages
export const deleteThread = mutation({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }) => {
    // Delete async to avoid timeout
    await ctx.scheduler.runAfter(0, internal.chat.deleteThreadAsync, {
      threadId,
    })
  },
})

// Internal action to delete thread
export const deleteThreadAsync = internalAction({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }) => {
    const agent = createChatAgent('anthropic/claude-3.5-sonnet')
    await agent.deleteThreadSync(ctx, { threadId })
  },
})

// List messages for UI (used with useUIMessages hook)
export const listThreadMessages = query({
  args: {
    threadId: v.string(),
    paginationOpts: paginationOptsValidator,
    streamArgs: vStreamArgs,
  },
  handler: async (ctx, args) => {
    // Fetch regular non-streaming messages
    const paginated = await listUIMessages(ctx, components.agent, args)

    // Fetch streaming deltas
    const streams = await syncStreams(ctx, components.agent, {
      ...args,
      includeStatuses: ['streaming', 'aborted', 'finished'],
    })

    return { ...paginated, streams }
  },
})

// Send message - creates thread if needed, saves prompt, and schedules async response
export const sendMessage = mutation({
  args: {
    threadId: v.optional(v.string()),
    prompt: v.string(),
    model: v.string(),
    useRag: v.boolean(),
  },
  handler: async (ctx, { threadId, prompt, model, useRag }) => {
    // Create thread if not provided
    const actualThreadId =
      threadId ??
      (await createThread(ctx, components.agent, {
        userId: USER_ID,
      }))

    // Save the user message
    const { messageId } = await saveMessage(ctx, components.agent, {
      threadId: actualThreadId,
      prompt,
    })

    // Check if this is the first message in the thread
    const messages = await listUIMessages(ctx, components.agent, {
      threadId: actualThreadId,
      paginationOpts: { cursor: null, numItems: 2 },
    })
    const isFirstMessage = messages.page.length <= 1

    // Schedule async streaming response
    await ctx.scheduler.runAfter(0, internal.chat.streamAsync, {
      threadId: actualThreadId,
      promptMessageId: messageId,
      model,
      useRag,
      isFirstMessage,
    })

    return { threadId: actualThreadId, messageId }
  },
})

// Internal action for async streaming
export const streamAsync = internalAction({
  args: {
    threadId: v.string(),
    promptMessageId: v.string(),
    model: v.string(),
    useRag: v.boolean(),
    isFirstMessage: v.boolean(),
  },
  handler: async (
    ctx,
    { threadId, promptMessageId, model, useRag, isFirstMessage },
  ) => {
    const agent = createChatAgent(model)
    const systemPrompt = useRag
      ? SYSTEM_PROMPTS.ragStrict
      : SYSTEM_PROMPTS.ragFlexible

    // Get the prompt message content to include in the response
    const result = await agent.streamText(
      ctx,
      { threadId },
      {
        promptMessageId,
        system: systemPrompt,
      } as Parameters<typeof agent.streamText>[2],
      {
        saveStreamDeltas: {
          chunking: 'word',
          throttleMs: 100,
        },
      },
    )

    await result.consumeStream()

    // Generate title for first message
    if (isFirstMessage) {
      await ctx.runMutation(internal.chat.generateTitle, {
        threadId,
        model,
      })
    }
  },
})

// Internal mutation to generate title (called after streaming completes)
export const generateTitle = internalMutation({
  args: {
    threadId: v.string(),
    model: v.string(),
  },
  handler: async (ctx, { threadId, model }) => {
    // Schedule the title generation action
    await ctx.scheduler.runAfter(0, internal.chat.generateTitleAsync, {
      threadId,
      model,
    })
  },
})

// Internal action to generate title using AI
export const generateTitleAsync = internalAction({
  args: {
    threadId: v.string(),
    model: v.string(),
  },
  handler: async (ctx, { threadId, model }) => {
    const agent = createChatAgent(model)

    // Get the first user message to base the title on
    const firstMessage = await ctx.runQuery(internal.chat.getFirstUserMessage, {
      threadId,
    })

    if (!firstMessage) return

    const titleResult = await agent.generateText(
      ctx,
      { threadId },
      {
        prompt: `Generate a short 3-6 word title for this conversation. The user asked: "${firstMessage}". Return only the title, no quotes or punctuation at the end.`,
        system:
          'You are a title generator. Output only the title text, nothing else.',
      } as Parameters<typeof agent.generateText>[2],
      { storageOptions: { saveMessages: 'none' } },
    )

    // Update the thread title
    await ctx.runMutation(internal.chat.updateTitleInternal, {
      threadId,
      title: titleResult.text.trim(),
    })
  },
})

// Internal query to get first user message
export const getFirstUserMessage = internalQuery({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }) => {
    const messages = await listUIMessages(ctx, components.agent, {
      threadId,
      paginationOpts: { cursor: null, numItems: 10 },
    })

    const userMessage = messages.page.find((m) => m.role === 'user')
    return userMessage?.text ?? null
  },
})

// Internal mutation to update title
export const updateTitleInternal = internalMutation({
  args: {
    threadId: v.string(),
    title: v.string(),
  },
  handler: async (ctx, { threadId, title }) => {
    await ctx.runMutation(components.agent.threads.updateThread, {
      threadId,
      patch: { title },
    })
  },
})

// Regenerate response - re-sends the last user message to get a new response
export const regenerateResponse = mutation({
  args: {
    threadId: v.string(),
    model: v.string(),
    useRag: v.boolean(),
  },
  handler: async (ctx, { threadId, model, useRag }) => {
    // Get the last few messages to find the last user message
    const messages = await listUIMessages(ctx, components.agent, {
      threadId,
      paginationOpts: { cursor: null, numItems: 10 },
    })

    // Find the last user message
    const lastUserMessage = [...messages.page]
      .reverse()
      .find((m) => m.role === 'user')

    if (!lastUserMessage) {
      throw new Error('No user message found to regenerate from')
    }

    // Save a new user message with the same prompt (to trigger a new response)
    const { messageId } = await saveMessage(ctx, components.agent, {
      threadId,
      prompt: lastUserMessage.text,
    })

    // Schedule async streaming response
    await ctx.scheduler.runAfter(0, internal.chat.streamAsync, {
      threadId,
      promptMessageId: messageId,
      model,
      useRag,
      isFirstMessage: false,
    })

    return { messageId }
  },
})
