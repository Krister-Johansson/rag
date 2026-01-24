import { v } from 'convex/values'
import { action } from './_generated/server'
import { rag } from './rag'

// Search result type for frontend
export type SearchResult = {
  entryId: string
  text: string
  score: number
  title: string | null
  metadata: Record<string, unknown>
}

// Action to search documents using vector similarity
export const searchDocuments = action({
  args: {
    query: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args): Promise<Array<SearchResult>> => {
    const { query, limit = 10 } = args

    if (!query.trim() || query.length < 3) {
      return []
    }

    try {
      const { results, entries } = await rag.search(ctx, {
        namespace: 'documents',
        query,
        limit,
        vectorScoreThreshold: 0.3, // Lower threshold for more results
      })

      // Create a map of entries for quick lookup
      const entryMap = new Map(entries.map((e) => [e.entryId, e]))

      // Transform results to frontend-friendly format
      return results.map((result) => {
        const entry = entryMap.get(result.entryId)
        // Combine content texts
        const text = result.content.map((c) => c.text).join('\n')

        return {
          entryId: result.entryId,
          text,
          score: result.score,
          title: entry?.title ?? null,
          metadata: entry?.metadata ?? {},
        }
      })
    } catch (error) {
      console.error('Search error:', error)
      return []
    }
  },
})
