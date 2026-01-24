import { FileIcon, X } from 'lucide-react'
import { useMemo } from 'react'
import { TableFilesSearchEmptyState } from './table-files.search-empty-state'
import type { ColumnDef } from '@tanstack/react-table'
import type { TableFilesRow, TableFilesSearchResult } from './table-files.types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DataTable } from '@/components/ui/data-table'
import { FileActions } from '@/components/file-actions'
import { getTagClasses } from '@/lib/constants'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export function TableFilesSearchResults({
  results,
  query,
  onClear,
  files,
}: {
  results: Array<TableFilesSearchResult>
  query: string
  onClear: () => void
  files: Array<TableFilesRow>
}) {
  const filesMap = useMemo(() => {
    const map = new Map<string, TableFilesRow>()
    files.forEach((file) => map.set(file._id, file))
    return map
  }, [files])

  if (results.length === 0) {
    return <TableFilesSearchEmptyState onClear={onClear} />
  }

  const searchColumns: Array<ColumnDef<TableFilesSearchResult>> = [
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

        if (!fileId) return null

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
