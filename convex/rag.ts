import { RAG } from '@convex-dev/rag'
import { createOpenRouter } from '@openrouter/ai-sdk-provider'
import { components } from './_generated/api'

// Initialize OpenRouter with API key from environment
const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
})

// Define filter types for type-safe filtering
type FilterTypes = {
  mimeType: string
  fileId: string
}

// Initialize RAG component with OpenRouter embeddings
export const rag = new RAG<FilterTypes>(components.rag, {
  textEmbeddingModel: openrouter.textEmbeddingModel(
    'openai/text-embedding-3-small',
  ),
  embeddingDimension: 1536,
  filterNames: ['mimeType', 'fileId'],
})
