// Search result type matching the Convex action return type
export type TableFilesSearchResult = {
  entryId: string
  text: string
  score: number
  title: string | null
  metadata: Record<string, unknown>
}

export type TableFilesRow = {
  _id: string
  _creationTime: number
  fileName: string
  title?: string
  description?: string
  tags?: Array<string>
  status: 'pending' | 'analyzing' | 'indexing' | 'ready' | 'error'
  downloadUrl: string | null
  mimeType: string
  size: number
}
