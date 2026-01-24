'use client'

import { BrainIcon, ChevronDownIcon, LoaderIcon } from 'lucide-react'
import { Collapsible as CollapsiblePrimitive } from 'radix-ui'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ReasoningContextValue {
  isStreaming: boolean
}

const ReasoningContext = createContext<ReasoningContextValue | null>(null)

function useReasoning() {
  const context = useContext(ReasoningContext)
  if (!context) {
    throw new Error('useReasoning must be used within a Reasoning component')
  }
  return context
}

interface ReasoningProps extends HTMLAttributes<HTMLDivElement> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  isStreaming?: boolean
  children: ReactNode
}

function Reasoning({
  open,
  defaultOpen = false,
  onOpenChange,
  isStreaming = false,
  className,
  children,
  ...props
}: ReasoningProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const prevStreamingRef = useRef(isStreaming)

  // Auto-open when streaming starts, auto-close when streaming ends
  useEffect(() => {
    if (isStreaming && !prevStreamingRef.current) {
      // Streaming started - open
      setIsOpen(true)
      onOpenChange?.(true)
    } else if (!isStreaming && prevStreamingRef.current) {
      // Streaming ended - close
      setIsOpen(false)
      onOpenChange?.(false)
    }
    prevStreamingRef.current = isStreaming
  }, [isStreaming, onOpenChange])

  const actualOpen = open ?? isOpen

  return (
    <ReasoningContext.Provider value={{ isStreaming }}>
      <CollapsiblePrimitive.Root
        open={actualOpen}
        onOpenChange={(value) => {
          setIsOpen(value)
          onOpenChange?.(value)
        }}
        className={cn('w-full', className)}
        {...props}
      >
        {children}
      </CollapsiblePrimitive.Root>
    </ReasoningContext.Provider>
  )
}

interface ReasoningTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  duration?: number
}

function ReasoningTrigger({
  duration,
  className,
  ...props
}: ReasoningTriggerProps) {
  const { isStreaming } = useReasoning()

  const durationText = duration
    ? duration >= 60
      ? `${Math.floor(duration / 60)}m ${duration % 60}s`
      : `${duration}s`
    : null

  return (
    <CollapsiblePrimitive.Trigger
      className={cn(
        'inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors',
        className,
      )}
      {...props}
    >
      {isStreaming ? (
        <LoaderIcon className="size-3.5 animate-spin" />
      ) : (
        <BrainIcon className="size-3.5" />
      )}
      <span>
        {isStreaming
          ? 'Thinking...'
          : durationText
            ? `Thought for ${durationText}`
            : 'Thought process'}
      </span>
      <ChevronDownIcon className="size-3.5 transition-transform duration-200 in-data-[state=open]:rotate-180" />
    </CollapsiblePrimitive.Trigger>
  )
}

interface ReasoningContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

function ReasoningContent({
  className,
  children,
  ...props
}: ReasoningContentProps) {
  return (
    <CollapsiblePrimitive.Content
      className={cn(
        'overflow-hidden data-[state=closed]:animate-collapse-up data-[state=open]:animate-collapse-down',
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'mt-2 rounded-lg border border-dashed bg-muted/30 p-3 text-sm text-muted-foreground italic',
          className,
        )}
      >
        {children}
      </div>
    </CollapsiblePrimitive.Content>
  )
}

export { Reasoning, ReasoningContent, ReasoningTrigger }
