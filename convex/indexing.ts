import { v } from 'convex/values'
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters'
import { internalAction, internalMutation } from './_generated/server'
import { internal } from './_generated/api'
import { rag } from './rag'
import { isMarkdown, parseFile } from './parsers'

// Internal mutation to update file status to indexing
export const setFileIndexing = internalMutation({
  args: { fileId: v.id('files') },
  handler: async (ctx, args): Promise<void> => {
    await ctx.db.patch('files', args.fileId, { status: 'indexing' })
  },
})

// Internal mutation to update file status after indexing
export const setFileIndexed = internalMutation({
  args: {
    fileId: v.id('files'),
    status: v.union(v.literal('ready'), v.literal('error')),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<void> => {
    const { fileId, status, errorMessage } = args
    await ctx.db.patch('files', fileId, {
      status,
      ...(errorMessage && { errorMessage }),
    })
  },
})

// Internal action to index a file after analysis
export const indexFile = internalAction({
  args: { fileId: v.id('files') },
  handler: async (ctx, args): Promise<{ success: boolean; error?: string }> => {
    const { fileId } = args

    // Get the file record
    const file = await ctx.runQuery(internal.files.getFileInternal, {
      fileId,
    })

    if (!file) {
      return { success: false, error: 'File not found' }
    }

    // Mark as indexing
    await ctx.runMutation(internal.indexing.setFileIndexing, { fileId })

    try {
      // Get the file content from storage
      const fileBlob = await ctx.storage.get(file.storageId)
      if (!fileBlob) {
        throw new Error('Could not get file from storage')
      }

      // Parse file using the extensible parser system
      const parseResult = await parseFile(
        fileBlob,
        file.fileName,
        file.mimeType,
      )

      if (!parseResult.success) {
        // Handle skipped files (unsupported types, empty files)
        if (parseResult.skipped) {
          await ctx.runMutation(internal.indexing.setFileIndexed, {
            fileId,
            status: 'ready',
          })
          console.log(
            `Skipped indexing for file ${fileId}: ${parseResult.error}`,
          )
          return {
            success: true,
            error: `Skipped indexing: ${parseResult.error}`,
          }
        }
        // Actual parsing error
        throw new Error(parseResult.error)
      }

      const text = parseResult.text

      // Create text splitter based on file type
      // Markdown files get special handling for better chunk boundaries
      let splitter: RecursiveCharacterTextSplitter

      if (isMarkdown(file.mimeType)) {
        // Use markdown-aware splitter
        splitter = RecursiveCharacterTextSplitter.fromLanguage('markdown', {
          chunkSize: 1000,
          chunkOverlap: 200,
        })
      } else {
        // Use default recursive splitter
        splitter = new RecursiveCharacterTextSplitter({
          chunkSize: 1000,
          chunkOverlap: 200,
          separators: ['\n\n', '\n', '. ', ' ', ''],
        })
      }

      // Split text into chunks
      const chunks = await splitter.splitText(text)

      if (chunks.length === 0) {
        await ctx.runMutation(internal.indexing.setFileIndexed, {
          fileId,
          status: 'ready',
        })
        return { success: true, error: 'Skipped indexing: no chunks generated' }
      }

      // Build metadata object without undefined values
      const metadata: Record<string, string | number | Array<string>> = {
        fileId,
        fileName: file.fileName,
        mimeType: file.mimeType,
        totalChunks: chunks.length,
      }
      if (file.title) metadata.title = file.title
      if (file.description) metadata.description = file.description
      if (file.tags) metadata.tags = file.tags

      // Add to RAG with metadata
      const { replacedEntry } = await rag.add(ctx, {
        namespace: 'documents',
        key: fileId, // Allows re-indexing on update
        chunks,
        title: file.title || file.fileName,
        metadata,
      })

      // Clean up old version if it was replaced
      if (replacedEntry) {
        await rag.delete(ctx, { entryId: replacedEntry.entryId })
      }

      // Mark as ready
      await ctx.runMutation(internal.indexing.setFileIndexed, {
        fileId,
        status: 'ready',
      })

      return { success: true }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error during indexing'
      console.error(`Error indexing file ${fileId}:`, error)

      // Mark as error
      await ctx.runMutation(internal.indexing.setFileIndexed, {
        fileId,
        status: 'error',
        errorMessage,
      })

      return { success: false, error: errorMessage }
    }
  },
})

// Internal action to delete indexed content for a file
export const deleteIndexedContent = internalAction({
  args: { fileId: v.id('files') },
  handler: async (ctx, args): Promise<void> => {
    const { fileId } = args

    try {
      // Find the entry by key and delete it
      // Note: We search for entries and filter by key since we used the fileId as key
      const entries = await rag.list(ctx, {
        paginationOpts: { cursor: null, numItems: 100 },
      })

      for (const entry of entries.page) {
        if (entry.key === fileId) {
          await rag.delete(ctx, { entryId: entry.entryId })
          console.log(`Deleted indexed content for file ${fileId}`)
          return
        }
      }
      console.log(`No indexed content found for file ${fileId}`)
    } catch (error) {
      // Ignore errors if content doesn't exist
      console.log(`Error deleting indexed content for file ${fileId}:`, error)
    }
  },
})
