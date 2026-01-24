'use client'

import * as React from 'react'
import { ChevronUpIcon, SettingsIcon } from 'lucide-react'
import { Collapsible as CollapsiblePrimitive } from 'radix-ui'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

interface ChainOfThoughtProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

function ChainOfThought({
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: ChainOfThoughtProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen)
  const actualOpen = open ?? isOpen

  return (
    <CollapsiblePrimitive.Root
      open={actualOpen}
      onOpenChange={(value) => {
        setIsOpen(value)
        onOpenChange?.(value)
      }}
      className={cn('', className)}
      {...props}
    >
      {children}
    </CollapsiblePrimitive.Root>
  )
}

interface ChainOfThoughtHeaderProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode
}

function ChainOfThoughtHeader({
  className,
  children,
  ...props
}: ChainOfThoughtHeaderProps) {
  return (
    <CollapsiblePrimitive.Trigger
      className={cn(
        'flex w-full items-center justify-between text-sm font-medium text-foreground hover:text-foreground/80 transition-colors',
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        <SettingsIcon className="size-4" />
        <span>{children || 'Chain of Thought'}</span>
      </div>
      <ChevronUpIcon className="size-4 transition-transform duration-200 in-data-[state=closed]:rotate-180" />
    </CollapsiblePrimitive.Trigger>
  )
}

interface ChainOfThoughtContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function ChainOfThoughtContent({
  className,
  children,
  ...props
}: ChainOfThoughtContentProps) {
  return (
    <CollapsiblePrimitive.Content
      className={cn(
        'overflow-hidden data-[state=closed]:animate-collapse-up data-[state=open]:animate-collapse-down',
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-3 pt-3">{children}</div>
    </CollapsiblePrimitive.Content>
  )
}

interface ChainOfThoughtStepProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: LucideIcon
  label: string
  status?: 'complete' | 'active' | 'pending'
  children?: React.ReactNode
}

function ChainOfThoughtStep({
  icon: Icon,
  label,
  status = 'complete',
  className,
  children,
  ...props
}: ChainOfThoughtStepProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)} {...props}>
      <div className="flex items-start gap-2">
        <div className="flex size-5 shrink-0 items-center justify-center text-muted-foreground">
          {Icon ? (
            <Icon className="size-4" />
          ) : (
            <span className="text-lg leading-none">•</span>
          )}
        </div>
        <span className="text-sm text-foreground">{label}</span>
      </div>
      {children && <div className="ml-7">{children}</div>}
    </div>
  )
}

interface ChainOfThoughtSearchResultsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function ChainOfThoughtSearchResults({
  className,
  children,
  ...props
}: ChainOfThoughtSearchResultsProps) {
  return (
    <div className={cn('flex flex-wrap gap-1', className)} {...props}>
      {children}
    </div>
  )
}

interface ChainOfThoughtSearchResultProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function ChainOfThoughtSearchResult({
  className,
  children,
  ...props
}: ChainOfThoughtSearchResultProps) {
  return (
    <Badge
      variant="secondary"
      className={cn('rounded-full text-xs font-normal', className)}
      {...props}
    >
      {children}
    </Badge>
  )
}

interface ChainOfThoughtImageProps extends React.HTMLAttributes<HTMLDivElement> {
  caption?: string
  children: React.ReactNode
}

function ChainOfThoughtImage({
  caption,
  className,
  children,
  ...props
}: ChainOfThoughtImageProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)} {...props}>
      <div className="flex items-center justify-center rounded-lg bg-muted/50 p-6">
        {children}
      </div>
      {caption && <p className="text-sm text-muted-foreground">{caption}</p>}
    </div>
  )
}

export {
  ChainOfThought,
  ChainOfThoughtHeader,
  ChainOfThoughtContent,
  ChainOfThoughtStep,
  ChainOfThoughtSearchResults,
  ChainOfThoughtSearchResult,
  ChainOfThoughtImage,
}
