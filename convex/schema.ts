import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'
import { fileStatusValidator } from './shared'

export default defineSchema({
  files: defineTable({
    storageId: v.id('_storage'),
    fileName: v.string(),
    mimeType: v.string(),
    size: v.number(),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    status: fileStatusValidator,
    errorMessage: v.optional(v.string()),
  })
    .index('by_status', ['status'])
    .index('by_storageId', ['storageId']),
})
