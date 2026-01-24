import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Search,
  Upload,
  XCircle,
} from 'lucide-react'
import { FILE_STATUS } from '../../convex/shared'
import type { FileStatus } from '../../convex/shared'
import type { LucideIcon } from 'lucide-react'

// =============================================================================
// FILE STATUS (Database status for processed files)
// =============================================================================

// Re-export from shared Convex module (single source of truth)
export { FILE_STATUS, type FileStatus }

export interface FileStatusConfig {
  label: string
  color: string
  bgColor: string
  icon: LucideIcon
  isLoading?: boolean
}

export const FILE_STATUS_CONFIG: Record<FileStatus, FileStatusConfig> = {
  pending: {
    label: 'Pending',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    icon: Clock,
    isLoading: true,
  },
  analyzing: {
    label: 'Analyzing',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    icon: Loader2,
    isLoading: true,
  },
  indexing: {
    label: 'Indexing',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    icon: Search,
    isLoading: true,
  },
  ready: {
    label: 'Ready',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
    icon: CheckCircle2,
  },
  error: {
    label: 'Error',
    color: 'text-destructive',
    bgColor: 'bg-destructive/10',
    icon: AlertCircle,
  },
}

// =============================================================================
// UPLOAD STATUS (Client-side upload progress)
// =============================================================================

export const UPLOAD_STATUS = {
  pending: 'pending',
  uploading: 'uploading',
  complete: 'complete',
  error: 'error',
} as const

export type UploadStatus = (typeof UPLOAD_STATUS)[keyof typeof UPLOAD_STATUS]

export interface UploadStatusConfig {
  label: string
  color: string
  bgColor: string
  icon: LucideIcon
  isLoading?: boolean
}

export const UPLOAD_STATUS_CONFIG: Record<UploadStatus, UploadStatusConfig> = {
  pending: {
    label: 'Waiting...',
    color: 'text-muted-foreground',
    bgColor: 'bg-primary/10',
    icon: Clock,
  },
  uploading: {
    label: 'Uploading',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    icon: Upload,
    isLoading: true,
  },
  complete: {
    label: 'Uploaded',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
    icon: CheckCircle2,
  },
  error: {
    label: 'Failed',
    color: 'text-destructive',
    bgColor: 'bg-destructive/10',
    icon: XCircle,
  },
}

// =============================================================================
// TAG COLORS
// =============================================================================

export const TAG_COLORS = {
  default: 'default',
  blue: 'blue',
  green: 'green',
  yellow: 'yellow',
  orange: 'orange',
  red: 'red',
  purple: 'purple',
  pink: 'pink',
  cyan: 'cyan',
} as const

export type TagColor = (typeof TAG_COLORS)[keyof typeof TAG_COLORS]

export interface TagColorConfig {
  bg: string
  text: string
  border: string
}

export const TAG_COLOR_CONFIG: Record<TagColor, TagColorConfig> = {
  default: {
    bg: 'bg-secondary',
    text: 'text-secondary-foreground',
    border: 'border-transparent',
  },
  blue: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-500/20',
  },
  green: {
    bg: 'bg-green-500/10',
    text: 'text-green-600 dark:text-green-400',
    border: 'border-green-500/20',
  },
  yellow: {
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-600 dark:text-yellow-400',
    border: 'border-yellow-500/20',
  },
  orange: {
    bg: 'bg-orange-500/10',
    text: 'text-orange-600 dark:text-orange-400',
    border: 'border-orange-500/20',
  },
  red: {
    bg: 'bg-red-500/10',
    text: 'text-red-600 dark:text-red-400',
    border: 'border-red-500/20',
  },
  purple: {
    bg: 'bg-purple-500/10',
    text: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-500/20',
  },
  pink: {
    bg: 'bg-pink-500/10',
    text: 'text-pink-600 dark:text-pink-400',
    border: 'border-pink-500/20',
  },
  cyan: {
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-600 dark:text-cyan-400',
    border: 'border-cyan-500/20',
  },
}

/**
 * Get a consistent color for a tag based on its name.
 * Uses a simple hash to assign colors deterministically.
 */
export function getTagColor(tag: string): TagColor {
  const colors = Object.keys(TAG_COLORS).filter(
    (c) => c !== 'default',
  ) as Array<TagColor>
  let hash = 0
  for (let i = 0; i < tag.length; i++) {
    hash = (hash << 5) - hash + tag.charCodeAt(i)
    hash |= 0 // Convert to 32bit integer
  }
  return colors[Math.abs(hash) % colors.length]
}

/**
 * Get the CSS classes for a tag based on its name.
 */
export function getTagClasses(tag: string): string {
  const color = getTagColor(tag)
  const config = TAG_COLOR_CONFIG[color]
  return `${config.bg} ${config.text} ${config.border} border`
}
