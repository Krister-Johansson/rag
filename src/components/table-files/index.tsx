import { useMemo, useRef, useState } from 'react'
import { convexQuery } from '@convex-dev/react-query'
import { useSuspenseQuery } from '@tanstack/react-query'
import { debounce } from '@tanstack/pacer'
import { useAction } from 'convex/react'
import { api } from 'convex/_generated/api'
import { Filter, Loader2, Search, X } from 'lucide-react'
import { TableFilesEmptyState } from './table-files.empty-state'
import { tableFilesColumns } from './table-files.columns'
import { TableFilesSearchResults } from './table-files.search-results'
import type { ColumnFiltersState } from '@tanstack/react-table'
import type { TableFilesSearchResult } from './table-files.types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'

export { TableFilesSkeleton } from './table-files.skeleton'

export function TableFiles() {
  const { data: files } = useSuspenseQuery(convexQuery(api.files.listFiles, {}))

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] =
    useState<Array<TableFilesSearchResult> | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const searchAction = useAction(api.search.searchDocuments)
  const searchGenerationRef = useRef(0)

  const debouncedSearch = useMemo(() => {
    return debounce(
      async (query: string, generation: number) => {
        if (generation !== searchGenerationRef.current) return
        if (!query.trim() || query.length < 3) return

        setIsSearching(true)
        try {
          const results = await searchAction({ query })
          if (generation !== searchGenerationRef.current) return
          setSearchResults(results)
        } finally {
          if (generation === searchGenerationRef.current) {
            setIsSearching(false)
          }
        }
      },
      { wait: 300 },
    )
  }, [searchAction])

  const handleSearch = () => {
    if (searchQuery.trim().length >= 3) {
      debouncedSearch(searchQuery, searchGenerationRef.current)
    }
  }

  const clearSearch = () => {
    searchGenerationRef.current += 1
    setSearchQuery('')
    setSearchResults(null)
    setIsSearching(false)
  }

  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    files.forEach((file) => {
      file.tags?.forEach((tag) => tagSet.add(tag))
    })
    return Array.from(tagSet).sort()
  }, [files])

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
    return <TableFilesEmptyState />
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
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
              debouncedSearch(value, searchGenerationRef.current)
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

      {searchResults ? (
        <TableFilesSearchResults
          results={searchResults}
          query={searchQuery}
          onClear={clearSearch}
          files={files}
        />
      ) : (
        <DataTable
          columns={tableFilesColumns}
          data={files}
          columnFilters={columnFilters}
          onColumnFiltersChange={setColumnFilters}
        />
      )}
    </div>
  )
}
