import { Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { convexQuery } from '@convex-dev/react-query'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useAction } from 'convex/react'
import { api } from 'convex/_generated/api'
import {
  FileIcon,
  FileTextIcon,
  Filter,
  Loader2,
  Search,
  X,
} from 'lucide-react'
import { DateTime } from 'luxon'
import type { ColumnDef, ColumnFiltersState } from '@tanstack/react-table'
import type { FileStatus } from '@/lib/constants'
import { FILE_STATUS_CONFIG, getTagClasses } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ButtonUpload } from '@/components/button-upload'
import { FileActions } from '@/components/file-actions'
import { DataTable } from '@/components/ui/data-table'
import { TimeAgo } from '@/components/time-ago'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'

// Search result type matching the Convex action return type
type SearchResult = {
  entryId: string
  text: string
  score: number
  title: string | null
  metadata: Record<string, unknown>
}

type FileData = {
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

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const columns: Array<ColumnDef<FileData>> = [
  {
    accessorKey: 'title',
    header: 'Title',
    enableSorting: true,
    sortingFn: (rowA, rowB) => {
      const a = rowA.original.title || rowA.original.fileName
      const b = rowB.original.title || rowB.original.fileName
      return a.localeCompare(b)
    },
    cell: ({ row }) => {
      const file = row.original
      const title = file.title || file.fileName
      return (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10">
            <FileIcon className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="font-medium truncate max-w-[200px] cursor-default">
                  {title}
                </p>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[300px]">
                {title}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-xs text-muted-foreground truncate max-w-[200px] cursor-default">
                  {file.fileName}
                </p>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-[300px]">
                {file.fileName}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: 'description',
    header: 'Description',
    enableSorting: false,
    cell: ({ row }) => {
      const description = row.original.description
      if (!description) return <span className="text-muted-foreground">—</span>
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-sm text-muted-foreground truncate max-w-[300px] cursor-default">
              {description}
            </p>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-[400px]">
            {description}
          </TooltipContent>
        </Tooltip>
      )
    },
  },
  {
    accessorKey: 'tags',
    header: 'Tags',
    enableSorting: false,
    filterFn: (row, columnId, filterValue: Array<string>) => {
      if (filterValue.length === 0) return true
      const cellValue = row.getValue<Array<string> | undefined>(columnId)
      if (!cellValue) return false
      return filterValue.some((tag) => cellValue.includes(tag))
    },
    cell: ({ row }) => {
      const tags = row.original.tags
      if (!tags || tags.length === 0) {
        return <span className="text-muted-foreground">—</span>
      }
      return (
        <div className="flex flex-wrap gap-1">
          {tags.slice(0, 3).map((tag) => (
            <Badge key={tag} className={`text-xs ${getTagClasses(tag)}`}>
              {tag}
            </Badge>
          ))}
          {tags.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{tags.length - 3}
            </Badge>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: 'size',
    header: 'Size',
    enableSorting: true,
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {formatFileSize(row.original.size)}
      </span>
    ),
  },
  {
    accessorKey: '_creationTime',
    header: 'Uploaded',
    enableSorting: true,
    cell: ({ row }) => {
      const timestamp = row.original._creationTime
      const dt = DateTime.fromMillis(timestamp)
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <TimeAgo
              datetime={timestamp}
              className="text-muted-foreground cursor-default"
            />
          </TooltipTrigger>
          <TooltipContent side="top">
            {dt.toLocaleString(DateTime.DATETIME_MED)}
          </TooltipContent>
        </Tooltip>
      )
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    enableSorting: true,
    cell: ({ row }) => {
      const status = row.original.status as FileStatus
      const config = FILE_STATUS_CONFIG[status]
      const Icon = config.icon

      return (
        <div className={`flex items-center gap-2 ${config.color}`}>
          <Icon
            className={`h-4 w-4 ${config.isLoading ? 'animate-spin' : ''}`}
          />
          <span className="text-sm">{config.label}</span>
        </div>
      )
    },
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: ({ row }) => {
      const file = row.original
      return (
        <FileActions
          fileId={file._id}
          fileName={file.fileName}
          title={file.title}
          downloadUrl={file.downloadUrl}
        />
      )
    },
  },
]

export const Route = createFileRoute('/')({
  loader: async (opts) => {
    await opts.context.queryClient.ensureQueryData(
      convexQuery(api.files.listFiles, {}),
    )
  },
  component: ContentPage,
})

// Skeleton loading state for the table
function TableSkeleton() {
  return (
    <div className="space-y-4">
      {/* Skeleton for filters toolbar */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-20" />
      </div>

      {/* Skeleton for table */}
      <div className="rounded-md border">
        {/* Table header */}
        <div className="border-b bg-muted/50 px-4 py-3">
          <div className="flex items-center gap-8">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>

        {/* Table rows */}
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="border-b px-4 py-4 last:border-0">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-md" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-4 w-48" />
              <div className="flex gap-1">
                <Skeleton className="h-5 w-12 rounded-full" />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-8 w-8" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Empty state component
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <FileTextIcon className="h-12 w-12 text-muted-foreground/50" />
      <h3 className="mt-4 text-lg font-medium">No files uploaded</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Upload files to build your knowledge base
      </p>
      <div className="mt-6">
        <ButtonUpload />
      </div>
    </div>
  )
}

function ContentPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Ingested Content
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your RAG knowledge base
          </p>
        </div>

        <ButtonUpload />
      </header>
      <main className="flex-1 p-6">
        <Suspense fallback={<TableSkeleton />}>
          <FilesTable />
        </Suspense>
      </main>
    </div>
  )
}

// Search results component - uses table format
function SearchResults({
  results,
  query,
  onClear,
  files,
}: {
  results: Array<SearchResult>
  query: string
  onClear: () => void
  files: Array<FileData>
}) {
  // Create a lookup map for file data (for download URLs)
  const filesMap = useMemo(() => {
    const map = new Map<string, FileData>()
    files.forEach((file) => map.set(file._id, file))
    return map
  }, [files])
  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Search className="h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-medium">No results found</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Try a different search term
        </p>
        <Button variant="outline" className="mt-4" onClick={onClear}>
          Clear search
        </Button>
      </div>
    )
  }

  // Define columns for search results
  const searchColumns: Array<ColumnDef<SearchResult>> = [
    {
      accessorKey: 'title',
      header: 'Document',
      cell: ({ row }) => {
        const result = row.original
        const fileName = result.metadata.fileName as string | undefined
        const title = result.title || fileName || 'Untitled'
        return (
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10">
              <FileIcon className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <p className="font-medium truncate max-w-[200px] cursor-default">
                    {title}
                  </p>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[300px]">
                  {title}
                </TooltipContent>
              </Tooltip>
              {fileName && fileName !== title && (
                <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                  {fileName}
                </p>
              )}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'description',
      header: 'Description',
      enableSorting: false,
      cell: ({ row }) => {
        const description = row.original.metadata.description as
          | string
          | undefined
        if (!description)
          return <span className="text-muted-foreground">—</span>
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="text-sm text-muted-foreground truncate max-w-[300px] cursor-default">
                {description}
              </p>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[400px]">
              {description}
            </TooltipContent>
          </Tooltip>
        )
      },
    },
    {
      accessorKey: 'tags',
      header: 'Tags',
      cell: ({ row }) => {
        const tags = row.original.metadata.tags as Array<string> | undefined
        if (!tags || tags.length === 0) {
          return <span className="text-muted-foreground">—</span>
        }
        return (
          <div className="flex flex-wrap gap-1">
            {tags.slice(0, 3).map((tag) => (
              <Badge key={tag} className={`text-xs ${getTagClasses(tag)}`}>
                {tag}
              </Badge>
            ))}
            {tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{tags.length - 3}
              </Badge>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: 'score',
      header: 'Match',
      cell: ({ row }) => {
        const score = row.original.score
        const percent = Math.round(score * 100)
        return (
          <Badge
            variant={
              percent >= 70
                ? 'default'
                : percent >= 50
                  ? 'secondary'
                  : 'outline'
            }
            className="font-mono"
          >
            {percent}%
          </Badge>
        )
      },
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: ({ row }) => {
        const result = row.original
        const fileId = result.metadata.fileId as string | undefined
        const fileName = result.metadata.fileName as string | undefined

        // Can't show actions without fileId
        if (!fileId) return null

        // Look up the file to get download URL
        const file = filesMap.get(fileId)

        return (
          <FileActions
            fileId={fileId}
            fileName={fileName || 'Unknown'}
            title={result.title}
            downloadUrl={file?.downloadUrl}
          />
        )
      },
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {results.length} result{results.length !== 1 ? 's' : ''} for "{query}"
        </p>
        <Button variant="ghost" size="sm" onClick={onClear}>
          <X className="mr-1 h-4 w-4" />
          Clear search
        </Button>
      </div>

      <DataTable
        columns={searchColumns}
        data={results}
        columnFilters={[]}
        onColumnFiltersChange={() => {}}
      />
    </div>
  )
}

function FilesTable() {
  const { data: files } = useSuspenseQuery(convexQuery(api.files.listFiles, {}))

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] =
    useState<Array<SearchResult> | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const searchAction = useAction(api.search.searchDocuments)
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounced search function
  const debouncedSearch = useCallback(
    (query: string) => {
      // Clear any pending search
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }

      if (!query.trim() || query.length < 3) return

      searchTimeoutRef.current = setTimeout(async () => {
        setIsSearching(true)
        try {
          const results = await searchAction({ query })
          setSearchResults(results)
        } finally {
          setIsSearching(false)
        }
      }, 300)
    },
    [searchAction],
  )

  const handleSearch = () => {
    if (searchQuery.trim().length >= 3) {
      debouncedSearch(searchQuery)
    }
  }

  const clearSearch = () => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    setSearchQuery('')
    setSearchResults(null)
    setIsSearching(false)
  }

  // Extract all unique tags from files
  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    files.forEach((file) => {
      file.tags?.forEach((tag) => tagSet.add(tag))
    })
    return Array.from(tagSet).sort()
  }, [files])

  // Get currently selected tags from filter state
  const selectedTags = useMemo((): Array<string> => {
    const tagsFilter = columnFilters.find((f) => f.id === 'tags')
    if (!tagsFilter) return []
    return tagsFilter.value as Array<string>
  }, [columnFilters])

  const toggleTag = (tag: string) => {
    setColumnFilters((prev) => {
      const tagsFilter = prev.find((f) => f.id === 'tags')
      const currentTags: Array<string> = tagsFilter
        ? (tagsFilter.value as Array<string>)
        : []

      const newTags = currentTags.includes(tag)
        ? currentTags.filter((t) => t !== tag)
        : [...currentTags, tag]

      if (newTags.length === 0) {
        return prev.filter((f) => f.id !== 'tags')
      }

      return [
        ...prev.filter((f) => f.id !== 'tags'),
        { id: 'tags', value: newTags },
      ]
    })
  }

  const clearTagFilter = () => {
    setColumnFilters((prev) => prev.filter((f) => f.id !== 'tags'))
  }

  if (files.length === 0 && !searchResults) {
    return <EmptyState />
  }

  return (
    <div className="space-y-4">
      {/* Search and filters toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search bar */}
        <InputGroup className="w-full max-w-sm">
          <InputGroupAddon align="inline-start">
            <Search className="h-4 w-4" />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => {
              const value = e.target.value
              setSearchQuery(value)
              debouncedSearch(value)
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              onClick={handleSearch}
              disabled={isSearching || searchQuery.length < 3}
            >
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Search'
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>

        {/* Tags filter - only show when not searching */}
        {!searchResults && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Tags
                {selectedTags.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-2 rounded-full px-1.5"
                  >
                    {selectedTags.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[200px]">
              <DropdownMenuLabel>Filter by tags</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {allTags.length === 0 ? (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  No tags available
                </div>
              ) : (
                allTags.map((tag) => (
                  <DropdownMenuCheckboxItem
                    key={tag}
                    checked={selectedTags.includes(tag)}
                    onCheckedChange={() => toggleTag(tag)}
                  >
                    {tag}
                  </DropdownMenuCheckboxItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* Show selected tags as badges - only when not searching */}
        {!searchResults &&
          selectedTags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="cursor-pointer"
              onClick={() => toggleTag(tag)}
            >
              {tag}
              <X className="ml-1 h-3 w-3" />
            </Badge>
          ))}

        {!searchResults && selectedTags.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearTagFilter}
            className="h-7 px-2 text-muted-foreground"
          >
            Clear all
          </Button>
        )}
      </div>

      {/* Show search results or files table */}
      {searchResults ? (
        <SearchResults
          results={searchResults}
          query={searchQuery}
          onClear={clearSearch}
          files={files}
        />
      ) : (
        <DataTable
          columns={columns}
          data={files}
          columnFilters={columnFilters}
          onColumnFiltersChange={setColumnFilters}
        />
      )}
    </div>
  )
}
