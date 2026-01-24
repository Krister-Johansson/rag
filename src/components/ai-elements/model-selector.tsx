'use client'

import Fuse from 'fuse.js'
import { CheckIcon, ChevronDownIcon, SearchIcon } from 'lucide-react'
import { Popover } from 'radix-ui'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

// OpenRouter model type
interface OpenRouterModel {
  id: string
  name: string
  description?: string
  context_length?: number
  pricing?: {
    prompt: string
    completion: string
  }
  architecture?: {
    modality?: string
  }
}

interface ModelSelectorContextValue {
  selectedModel: string | null
  setSelectedModel: (model: string) => void
  open: boolean
  setOpen: (open: boolean) => void
  search: string
  setSearch: (search: string) => void
}

const ModelSelectorContext = createContext<ModelSelectorContextValue | null>(
  null,
)

function useModelSelector() {
  const context = useContext(ModelSelectorContext)
  if (!context) {
    throw new Error('useModelSelector must be used within a ModelSelector')
  }
  return context
}

interface ModelSelectorProps {
  value?: string
  onValueChange?: (value: string) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}

function ModelSelector({
  value,
  onValueChange,
  open: openProp,
  onOpenChange,
  children,
}: ModelSelectorProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const [internalValue, setInternalValue] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const open = openProp ?? internalOpen
  const setOpen = onOpenChange ?? setInternalOpen
  const selectedModel = value ?? internalValue
  const setSelectedModel = useCallback(
    (model: string) => {
      if (onValueChange) {
        onValueChange(model)
      } else {
        setInternalValue(model)
      }
    },
    [onValueChange],
  )

  return (
    <ModelSelectorContext.Provider
      value={{
        selectedModel,
        setSelectedModel,
        open,
        setOpen,
        search,
        setSearch,
      }}
    >
      <Popover.Root open={open} onOpenChange={setOpen}>
        {children}
      </Popover.Root>
    </ModelSelectorContext.Provider>
  )
}

interface ModelSelectorTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode
}

function ModelSelectorTrigger({
  className,
  children,
  ...props
}: ModelSelectorTriggerProps) {
  return (
    <Popover.Trigger asChild>
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          'h-8 gap-1.5 px-2.5 text-xs font-normal text-muted-foreground hover:text-foreground',
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="size-3.5 opacity-50" />
      </Button>
    </Popover.Trigger>
  )
}

interface ModelSelectorContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

function ModelSelectorContent({
  className,
  children,
  ...props
}: ModelSelectorContentProps) {
  const { setSearch } = useModelSelector()

  // Clear search when closing
  useEffect(() => {
    return () => setSearch('')
  }, [setSearch])

  return (
    <Popover.Portal>
      <Popover.Content
        align="start"
        sideOffset={4}
        className={cn(
          'z-50 w-72 rounded-lg border bg-popover p-0 shadow-md outline-none',
          'data-[state=open]:animate-in data-[state=closed]:animate-out',
          'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
          className,
        )}
        {...props}
      >
        {children}
      </Popover.Content>
    </Popover.Portal>
  )
}

interface ModelSelectorInputProps extends InputHTMLAttributes<HTMLInputElement> {}

function ModelSelectorInput({ className, ...props }: ModelSelectorInputProps) {
  const { search, setSearch } = useModelSelector()

  return (
    <div className="flex items-center gap-2 border-b px-3 py-2">
      <SearchIcon className="size-4 text-muted-foreground" />
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={cn(
          'flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground',
          className,
        )}
        {...props}
      />
    </div>
  )
}

interface ModelSelectorListProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

function ModelSelectorList({
  className,
  children,
  ...props
}: ModelSelectorListProps) {
  return (
    <ScrollArea className="h-[300px]">
      <div className={cn('p-1', className)} {...props}>
        {children}
      </div>
    </ScrollArea>
  )
}

interface ModelSelectorGroupProps extends HTMLAttributes<HTMLDivElement> {
  heading: string
  children: ReactNode
}

function ModelSelectorGroup({
  heading,
  className,
  children,
  ...props
}: ModelSelectorGroupProps) {
  return (
    <div className={cn('', className)} {...props}>
      <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
        {heading}
      </div>
      {children}
    </div>
  )
}

interface ModelSelectorItemProps extends HTMLAttributes<HTMLDivElement> {
  value: string
  children: ReactNode
}

function ModelSelectorItem({
  value,
  className,
  children,
  ...props
}: ModelSelectorItemProps) {
  const { selectedModel, setSelectedModel, setOpen } = useModelSelector()
  const isSelected = selectedModel === value

  return (
    <div
      role="option"
      aria-selected={isSelected}
      className={cn(
        'flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm',
        'hover:bg-accent hover:text-accent-foreground',
        isSelected && 'bg-accent',
        className,
      )}
      onClick={() => {
        setSelectedModel(value)
        setOpen(false)
      }}
      {...props}
    >
      {children}
      {isSelected && <CheckIcon className="ml-auto size-4" />}
    </div>
  )
}

interface ModelSelectorEmptyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

function ModelSelectorEmpty({
  className,
  children,
  ...props
}: ModelSelectorEmptyProps) {
  return (
    <div
      className={cn(
        'py-6 text-center text-sm text-muted-foreground',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

// Model name display component
function ModelSelectorName({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn('truncate', className)} {...props}>
      {children}
    </span>
  )
}

// Hook to fetch models from OpenRouter
function useOpenRouterModels() {
  const [models, setModels] = useState<Array<OpenRouterModel>>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchModels() {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/models')
        if (!response.ok) {
          throw new Error('Failed to fetch models')
        }
        const data = await response.json()
        // Get all models and sort by name
        const allModels = (data.data || []).sort(
          (a: OpenRouterModel, b: OpenRouterModel) =>
            a.name.localeCompare(b.name),
        )
        setModels(allModels)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setIsLoading(false)
      }
    }
    fetchModels()
  }, [])

  return { models, isLoading, error }
}

// Component to render filtered model list inside the ModelSelector context
interface ModelSelectorFilteredListProps {
  models: Array<OpenRouterModel>
  isLoading?: boolean
}

function ModelSelectorFilteredList({
  models,
  isLoading,
}: ModelSelectorFilteredListProps) {
  const { search } = useModelSelector()

  // Create Fuse instance for fuzzy search
  const fuse = useMemo(() => {
    return new Fuse(models, {
      keys: ['name', 'id'],
      threshold: 0.4, // 0 = exact match, 1 = match anything
      ignoreLocation: true, // Don't care where in string the match is
      includeScore: true,
      minMatchCharLength: 2,
    })
  }, [models])

  // Filter models based on search using Fuse.js fuzzy search
  const filteredModels = useMemo(() => {
    if (!search.trim()) return models

    const results = fuse.search(search)
    return results.map((r) => r.item)
  }, [models, search, fuse])

  // Group filtered models by provider
  const groupedModels = useMemo(() => {
    return groupModelsByProvider(filteredModels)
  }, [filteredModels])

  if (isLoading) {
    return <ModelSelectorEmpty>Loading models...</ModelSelectorEmpty>
  }

  if (filteredModels.length === 0) {
    return <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
  }

  return (
    <>
      {Object.entries(groupedModels).map(([provider, providerModels]) => (
        <ModelSelectorGroup key={provider} heading={provider}>
          {providerModels.map((model) => (
            <ModelSelectorItem key={model.id} value={model.id}>
              <ModelSelectorName>{model.name}</ModelSelectorName>
            </ModelSelectorItem>
          ))}
        </ModelSelectorGroup>
      ))}
    </>
  )
}

// Helper to get provider from model ID
function getProviderFromModelId(modelId: string): string {
  const parts = modelId.split('/')
  return parts[0] || 'unknown'
}

// Group models by provider
function groupModelsByProvider(
  models: Array<OpenRouterModel>,
): Record<string, Array<OpenRouterModel>> {
  const grouped: Partial<Record<string, Array<OpenRouterModel>>> = {}

  for (const model of models) {
    const provider = getProviderFromModelId(model.id)
    ;(grouped[provider] ??= []).push(model)
  }

  return grouped as Record<string, Array<OpenRouterModel>>
}

export {
  getProviderFromModelId,
  groupModelsByProvider,
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorEmpty,
  ModelSelectorFilteredList,
  ModelSelectorGroup,
  ModelSelectorInput,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorName,
  ModelSelectorTrigger,
  useModelSelector,
  useOpenRouterModels,
  type OpenRouterModel,
}
