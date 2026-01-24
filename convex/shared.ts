import { v } from 'convex/values'

// =============================================================================
// FILE STATUS - Single source of truth
// =============================================================================

export const FILE_STATUS = {
  pending: 'pending',
  analyzing: 'analyzing',
  indexing: 'indexing',
  ready: 'ready',
  error: 'error',
} as const

export type FileStatus = (typeof FILE_STATUS)[keyof typeof FILE_STATUS]

// Validator for use in schema
export const fileStatusValidator = v.union(
  v.literal(FILE_STATUS.pending),
  v.literal(FILE_STATUS.analyzing),
  v.literal(FILE_STATUS.indexing),
  v.literal(FILE_STATUS.ready),
  v.literal(FILE_STATUS.error),
)
