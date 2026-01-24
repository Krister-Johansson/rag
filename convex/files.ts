import { v } from 'convex/values'
import {
  action,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from './_generated/server'
import { internal } from './_generated/api'
import { isSupported } from './parsers'
import type { Doc, Id } from './_generated/dataModel'

// Internal query to get file (for use in actions) - defined first to avoid circular reference
export const getFileInternal = internalQuery({
  args: { fileId: v.id('files') },
  handler: async (ctx, args): Promise<Doc<'files'> | null> => {
    return await ctx.db.get('files', args.fileId)
  },
})

// Save a new file record after upload
export const saveFile = mutation({
  args: {
    storageId: v.id('_storage'),
    fileName: v.string(),
    mimeType: v.string(),
    size: v.number(),
  },
  handler: async (ctx, args): Promise<Id<'files'>> => {
    const fileId = await ctx.db.insert('files', {
      storageId: args.storageId,
      fileName: args.fileName,
      mimeType: args.mimeType,
      size: args.size,
      status: 'pending',
    })
    return fileId
  },
})

// List all files with their download URLs
export const listFiles = query({
  args: {},
  handler: async (ctx) => {
    const files = await ctx.db.query('files').order('desc').collect()

    const filesWithUrls = await Promise.all(
      files.map(async (file) => {
        const url = await ctx.storage.getUrl(file.storageId)
        return {
          ...file,
          downloadUrl: url,
        }
      }),
    )

    return filesWithUrls
  },
})

// Get a single file with download URL
export const getFile = query({
  args: { fileId: v.id('files') },
  handler: async (ctx, args) => {
    const file = await ctx.db.get('files', args.fileId)
    if (!file) return null

    const url = await ctx.storage.getUrl(file.storageId)
    return {
      ...file,
      downloadUrl: url,
    }
  },
})

// Get download URLs for multiple files (used for RAG sources)
export const getFileUrls = query({
  args: { fileIds: v.array(v.string()) },
  handler: async (ctx, args) => {
    const urlMap: Record<string, string | null> = {}

    await Promise.all(
      args.fileIds.map(async (fileId) => {
        try {
          const file = await ctx.db.get('files', fileId as Id<'files'>)
          if (file) {
            const url = await ctx.storage.getUrl(file.storageId)
            urlMap[fileId] = url
          } else {
            urlMap[fileId] = null
          }
        } catch {
          urlMap[fileId] = null
        }
      }),
    )

    return urlMap
  },
})

// Internal mutation to update file analysis results
export const updateFileAnalysis = internalMutation({
  args: {
    fileId: v.id('files'),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    status: v.union(
      v.literal('pending'),
      v.literal('analyzing'),
      v.literal('indexing'),
      v.literal('ready'),
      v.literal('error'),
    ),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<void> => {
    const { fileId, ...updates } = args
    await ctx.db.patch('files', fileId, updates)
  },
})

// Internal mutation to mark file as analyzing
export const setFileAnalyzing = internalMutation({
  args: { fileId: v.id('files') },
  handler: async (ctx, args): Promise<void> => {
    await ctx.db.patch('files', args.fileId, { status: 'analyzing' })
  },
})

// Analysis result type
type AnalysisResult =
  | { success: true; title: string; description: string; tags: Array<string> }
  | { success: false; error: string }

// Action to analyze file content using OpenRouter
export const analyzeFile = action({
  args: { fileId: v.id('files') },
  handler: async (ctx, args): Promise<AnalysisResult> => {
    // Get the file record
    const file = await ctx.runQuery(internal.files.getFileInternal, {
      fileId: args.fileId,
    })

    if (!file) {
      throw new Error('File not found')
    }

    // Mark as analyzing
    await ctx.runMutation(internal.files.setFileAnalyzing, {
      fileId: args.fileId,
    })

    try {
      // Get the file content from storage
      const fileUrl = await ctx.storage.getUrl(file.storageId)
      if (!fileUrl) {
        throw new Error('Could not get file URL')
      }

      const response = await fetch(fileUrl)
      if (!response.ok) {
        throw new Error('Could not fetch file content')
      }

      // For text-based files, read as text
      // For other files, we'll analyze based on filename and type
      let contentForAnalysis: string

      if (isSupported(file.mimeType)) {
        const text = await response.text()

        // Limit content size for analysis
        if (text.length > 100000) {
          contentForAnalysis =
            text.slice(0, 100000) + '\n... (content truncated)'
        } else {
          contentForAnalysis = text
        }
      } else {
        // For non-text files, provide metadata for analysis
        // TODO: Add LLM-based parsing for images, PDFs etc.
        // See: https://docs.convex.dev/agents/rag#ingesting-content
        contentForAnalysis = `File name: ${file.fileName}\nFile type: ${file.mimeType}\nFile size: ${file.size} bytes\n\nNote: This is a binary file. Please provide a title and description based on the filename and file type.`
      }

      // Call OpenRouter API
      const openRouterApiKey = process.env.OPENROUTER_API_KEY
      if (!openRouterApiKey) {
        throw new Error('OPENROUTER_API_KEY environment variable not set')
      }

      const aiResponse = await fetch(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openRouterApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'openai/gpt-4o',
            messages: [
              {
                role: 'system',
                content: `You are a file analysis assistant. Analyze the provided file content and respond with a valid JSON object containing:
- "title": A concise, descriptive title for the file (max 100 characters)
- "description": A brief description of what the file contains or does (max 300 characters)  
- "tags": An array of 3-5 relevant category tags (lowercase, single words or hyphenated)

Respond ONLY with the JSON object, no additional text.`,
              },
              {
                role: 'user',
                content: `Analyze this file (${file.fileName}):\n\n${contentForAnalysis}`,
              },
            ],
            max_tokens: 500,
            temperature: 0.3,
          }),
        },
      )

      if (!aiResponse.ok) {
        const errorText = await aiResponse.text()
        throw new Error(`OpenRouter API error: ${errorText}`)
      }

      const aiResult = (await aiResponse.json()) as {
        choices?: Array<{ message?: { content?: string } }>
      }
      const messageContent = aiResult.choices?.[0]?.message?.content

      if (!messageContent) {
        throw new Error('No response from AI model')
      }

      // Extract JSON from response
      const jsonMatch = messageContent.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('No JSON found in AI response')
      }

      const parsed = JSON.parse(jsonMatch[0]) as {
        title?: unknown
        description?: unknown
        tags?: unknown
      }

      // Validate and sanitize the response
      const title: string =
        typeof parsed.title === 'string'
          ? parsed.title.slice(0, 100)
          : file.fileName
      const description: string =
        typeof parsed.description === 'string'
          ? parsed.description.slice(0, 300)
          : ''
      const tags: Array<string> = Array.isArray(parsed.tags)
        ? (parsed.tags as Array<unknown>)
            .filter((t): t is string => typeof t === 'string')
            .slice(0, 5)
            .map((t) => t.toLowerCase().slice(0, 30))
        : []

      // Update the file record with analysis results (status will be updated by indexing)
      await ctx.runMutation(internal.files.updateFileAnalysis, {
        fileId: args.fileId,
        title,
        description,
        tags,
        status: 'indexing',
      })

      // Trigger indexing for vector search
      await ctx.scheduler.runAfter(0, internal.indexing.indexFile, {
        fileId: args.fileId,
      })

      return { success: true, title, description, tags }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error'
      console.error(`Error analyzing file ${args.fileId}:`, error)

      // Update file with error status
      await ctx.runMutation(internal.files.updateFileAnalysis, {
        fileId: args.fileId,
        status: 'error',
        errorMessage,
      })

      return { success: false, error: errorMessage }
    }
  },
})

// Delete a file and its storage
export const deleteFile = mutation({
  args: { fileId: v.id('files') },
  handler: async (ctx, args): Promise<void> => {
    const file = await ctx.db.get('files', args.fileId)
    if (!file) return

    // Schedule deletion of indexed content
    await ctx.scheduler.runAfter(0, internal.indexing.deleteIndexedContent, {
      fileId: args.fileId,
    })

    await ctx.storage.delete(file.storageId)
    await ctx.db.delete('files', args.fileId)
  },
})
