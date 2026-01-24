import { Agent, createTool } from '@convex-dev/agent'
import { createOpenRouter } from '@openrouter/ai-sdk-provider'
import { z } from 'zod'
import { components } from './_generated/api'
import { rag } from './rag'

// Initialize OpenRouter with API key from environment
const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
})

// RAG search tool - returns structured data for UI visualization
export const searchDocuments = createTool({
  description: 'Search uploaded documents for relevant information',
  args: z.object({
    query: z.string().describe('Search query for finding relevant documents'),
  }),
  handler: async (ctx, { query }): Promise<string> => {
    const { results, text, entries } = await rag.search(ctx, {
      namespace: 'documents',
      query,
      limit: 5,
    })

    // Format results with source metadata for UI
    // Deduplicate sources by fileId to avoid showing same file multiple times
    const seenFileIds = new Set<string>()
    const formattedSources: Array<{
      id: string
      title: string
      fileId: string | null
    }> = []

    for (const entry of entries) {
      const fileId = entry.metadata?.fileId as string | undefined
      if (fileId && !seenFileIds.has(fileId)) {
        seenFileIds.add(fileId)
        formattedSources.push({
          id: fileId,
          title: entry.title ?? 'Unknown',
          fileId,
        })
      } else if (!fileId) {
        formattedSources.push({
          id: `result-${formattedSources.length}`,
          title: entry.title ?? 'Unknown',
          fileId: null,
        })
      }
    }

    // Return as JSON string so the agent can parse it
    // The UI will extract this from the tool result
    return JSON.stringify({
      query,
      resultCount: results.length,
      sources: formattedSources,
      // Pre-formatted text from RAG for the LLM to use
      content: text,
    })
  },
})

// System prompts for different modes
export const SYSTEM_PROMPTS = {
  // RAG Enabled: Strict mode - MUST use documents
  ragStrict: `You are a helpful assistant that answers questions based ONLY on the uploaded documents.

IMPORTANT RULES:
- You MUST search the document database before answering ANY question
- ONLY use facts and information found in the search results
- If the documents don't contain relevant information, say "I couldn't find information about this in the uploaded documents"
- NEVER make up or assume information that isn't in the documents
- Always cite which document the information came from when possible`,

  // RAG Disabled: Flexible mode - CAN use documents when helpful
  ragFlexible: `You are a helpful assistant with access to a document database.

IMPORTANT RULES:
- You may search the document database when you think it would be helpful
- If you're asked about specific company/organizational information, search the documents first
- Be honest about what you know vs. what you found in documents
- NEVER make up facts or information - if you don't know something, say so
- When you use information from documents, mention that it came from the documents`,
}

// Factory function to create agent with specific model
export function createChatAgent(modelId: string) {
  return new Agent(components.agent, {
    name: 'RAG Assistant',
    languageModel: openrouter.chat(modelId),
    tools: { searchDocuments },
    maxSteps: 5, // Allow multiple tool calls
  })
}
