'use client'

import * as React from 'react'
import { SendIcon, SquareIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface PromptInputProps extends React.FormHTMLAttributes<HTMLFormElement> {
  children: React.ReactNode
  onSubmit?: (e: React.FormEvent) => void
}

function PromptInput({
  className,
  children,
  onSubmit,
  ...props
}: PromptInputProps) {
  return (
    <form
      className={cn('flex flex-col rounded-2xl border bg-muted/50', className)}
      onSubmit={onSubmit}
      {...props}
    >
      {children}
    </form>
  )
}

interface PromptInputBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function PromptInputBody({
  className,
  children,
  ...props
}: PromptInputBodyProps) {
  return (
    <div className={cn('px-4 pt-3', className)} {...props}>
      {children}
    </div>
  )
}

interface PromptInputTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

function PromptInputTextarea({
  className,
  ...props
}: PromptInputTextareaProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  const adjustHeight = React.useCallback(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
    }
  }, [])

  React.useEffect(() => {
    adjustHeight()
  }, [props.value, adjustHeight])

  return (
    <textarea
      ref={textareaRef}
      className={cn(
        'w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground',
        'min-h-[60px] max-h-[200px]',
        className,
      )}
      rows={2}
      onInput={adjustHeight}
      {...props}
    />
  )
}

interface PromptInputFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function PromptInputFooter({
  className,
  children,
  ...props
}: PromptInputFooterProps) {
  return (
    <div
      className={cn('flex items-center justify-between px-3 py-2', className)}
      {...props}
    >
      {children}
    </div>
  )
}

interface PromptInputToolsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function PromptInputTools({
  className,
  children,
  ...props
}: PromptInputToolsProps) {
  return (
    <div className={cn('flex items-center gap-1', className)} {...props}>
      {children}
    </div>
  )
}

interface PromptInputButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  children: React.ReactNode
}

function PromptInputButton({
  active = false,
  className,
  children,
  ...props
}: PromptInputButtonProps) {
  return (
    <Button
      type="button"
      variant={active ? 'secondary' : 'ghost'}
      size="sm"
      className={cn(
        'h-8 gap-1.5 px-2.5 text-xs font-normal text-muted-foreground hover:text-foreground',
        active &&
          'bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary',
        className,
      )}
      {...props}
    >
      {children}
    </Button>
  )
}

interface PromptInputSubmitProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  status?: 'ready' | 'streaming' | 'submitted' | 'error'
}

function PromptInputSubmit({
  status = 'ready',
  className,
  ...props
}: PromptInputSubmitProps) {
  const isLoading = status === 'streaming' || status === 'submitted'

  return (
    <Button
      type="submit"
      size="icon"
      className={cn('shrink-0 rounded-xl size-9', className)}
      disabled={props.disabled}
      {...props}
    >
      {isLoading ? (
        <SquareIcon className="size-4" />
      ) : (
        <SendIcon className="size-4" />
      )}
    </Button>
  )
}

export {
  PromptInput,
  PromptInputBody,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
  PromptInputButton,
  PromptInputSubmit,
}
