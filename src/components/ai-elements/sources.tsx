'use client'

import { ChevronDownIcon, DownloadIcon, FileTextIcon } from 'lucide-react'
import { Collapsible as CollapsiblePrimitive } from 'radix-ui'
import { useState } from 'react'
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface SourcesProps extends HTMLAttributes<HTMLDivElement> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}

function Sources({
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: SourcesProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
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

interface SourcesTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  count?: number
}

function SourcesTrigger({ count, className, ...props }: SourcesTriggerProps) {
  return (
    <CollapsiblePrimitive.Trigger
      className={cn(
        'inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors',
        className,
      )}
      {...props}
    >
      <Badge variant="secondary" className="gap-1 font-normal">
        <FileTextIcon className="size-3" />
        Used {count ?? 0} source{count !== 1 ? 's' : ''}
      </Badge>
      <ChevronDownIcon className="size-3.5 transition-transform duration-200 in-data-[state=open]:rotate-180" />
    </CollapsiblePrimitive.Trigger>
  )
}

interface SourcesContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

function SourcesContent({
  className,
  children,
  ...props
}: SourcesContentProps) {
  return (
    <CollapsiblePrimitive.Content
      className={cn(
        'overflow-hidden data-[state=closed]:animate-collapse-up data-[state=open]:animate-collapse-down',
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-1 pt-2">{children}</div>
    </CollapsiblePrimitive.Content>
  )
}

type SourceProps = {
  title: string
} & (
  | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | ({ href?: undefined } & HTMLAttributes<HTMLDivElement>)
)

function Source(props: SourceProps) {
  if (props.href !== undefined) {
    const { title, href, className, ...anchorProps } = props
    return (
      <a
        href={href}
        className={cn(
          'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors',
          'hover:bg-muted hover:text-foreground cursor-pointer group',
          className,
        )}
        {...anchorProps}
      >
        <FileTextIcon className="size-4 shrink-0" />
        <span className="flex-1 truncate">{title}</span>
        <DownloadIcon className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
      </a>
    )
  }

  const { title, className, href: _href, ...divProps } = props
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors',
        className,
      )}
      {...divProps}
    >
      <FileTextIcon className="size-4 shrink-0" />
      <span className="flex-1 truncate">{title}</span>
    </div>
  )
}

export { Source, Sources, SourcesContent, SourcesTrigger }
