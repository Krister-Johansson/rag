import { FileIcon } from 'lucide-react'
import { DateTime } from 'luxon'
import type { ColumnDef } from '@tanstack/react-table'
import type { FileStatus } from '@/lib/constants'
import type { TableFilesRow } from './table-files.types'
import { FILE_STATUS_CONFIG, getTagClasses } from '@/lib/constants'
import { formatFileSize } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { FileActions } from '@/components/file-actions'
import { TimeAgo } from '@/components/time-ago'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export const tableFilesColumns: Array<ColumnDef<TableFilesRow>> = [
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
            className={`h-4 w-4 ${'isLoading' in config ? 'animate-spin' : ''}`}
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
