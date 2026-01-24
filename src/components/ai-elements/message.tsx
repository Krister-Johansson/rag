'use client'

import * as React from 'react'
import Markdown from 'react-markdown'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface MessageProps extends React.HTMLAttributes<HTMLDivElement> {
  from: 'user' | 'assistant'
  children: React.ReactNode
}

function Message({ from, className, children, ...props }: MessageProps) {
  return (
    <div
      className={cn(
        'flex w-full',
        from === 'user' ? 'justify-end' : 'justify-start',
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'flex flex-col gap-2 max-w-[85%]',
          from === 'user' ? 'items-end' : 'items-start',
        )}
      >
        {children}
      </div>
    </div>
  )
}

interface MessageContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function MessageContent({
  className,
  children,
  ...props
}: MessageContentProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)} {...props}>
      {children}
    </div>
  )
}

interface MessageResponseProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  variant?: 'user' | 'assistant'
}

function MessageResponse({
  variant = 'assistant',
  className,
  children,
  ...props
}: MessageResponseProps) {
  const content = typeof children === 'string' ? children : ''

  if (variant === 'user') {
    return (
      <div
        className={cn(
          'rounded-2xl px-4 py-3 text-sm bg-primary text-primary-foreground',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    )
  }

  return (
    <div
      className={cn('rounded-2xl px-4 py-3 text-sm bg-muted', className)}
      {...props}
    >
      <Markdown
        components={{
          h2: ({ children: node }) => (
            <h2 className="text-base font-semibold mt-3 mb-2 first:mt-0">
              {node}
            </h2>
          ),
          h3: ({ children: node }) => (
            <h3 className="text-sm font-semibold mt-2 mb-1">{node}</h3>
          ),
          p: ({ children: node }) => (
            <p className="my-2 leading-relaxed first:mt-0 last:mb-0">{node}</p>
          ),
          ul: ({ children: node }) => (
            <ul className="my-2 ml-4 list-disc space-y-1">{node}</ul>
          ),
          ol: ({ children: node }) => (
            <ol className="my-2 ml-4 list-decimal space-y-1">{node}</ol>
          ),
          li: ({ children: node }) => (
            <li className="leading-relaxed">{node}</li>
          ),
          strong: ({ children: node }) => (
            <strong className="font-semibold">{node}</strong>
          ),
          code: ({ children: node }) => (
            <code className="bg-background/50 px-1.5 py-0.5 rounded text-xs font-mono">
              {node}
            </code>
          ),
          pre: ({ children: node }) => (
            <pre className="my-2 p-3 bg-background/50 rounded-lg overflow-x-auto text-xs">
              {node}
            </pre>
          ),
        }}
      >
        {content}
      </Markdown>
    </div>
  )
}

interface MessageActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function MessageActions({
  className,
  children,
  ...props
}: MessageActionsProps) {
  return (
    <div className={cn('flex items-center gap-1', className)} {...props}>
      {children}
    </div>
  )
}

interface MessageActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: React.ReactNode
}

function MessageAction({
  label,
  className,
  children,
  ...props
}: MessageActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'size-7 text-muted-foreground hover:text-foreground',
            className,
          )}
          {...props}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  )
}

export {
  Message,
  MessageContent,
  MessageResponse,
  MessageActions,
  MessageAction,
}
