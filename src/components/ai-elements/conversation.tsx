'use client'

import * as React from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'

interface ConversationContextValue {
  scrollRef: React.RefObject<HTMLDivElement | null>
  isAtBottom: boolean
  scrollToBottom: () => void
}

const ConversationContext =
  React.createContext<ConversationContextValue | null>(null)

function useConversation() {
  const context = React.useContext(ConversationContext)
  if (!context) {
    throw new Error('useConversation must be used within a Conversation')
  }
  return context
}

interface ConversationProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function Conversation({ className, children, ...props }: ConversationProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [isAtBottom, setIsAtBottom] = React.useState(true)

  const scrollToBottom = React.useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [])

  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const update = () => {
      // within 24px counts as "at bottom" (accounts for padding)
      const distanceFromBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight
      setIsAtBottom(distanceFromBottom <= 24)
    }

    update()
    el.addEventListener('scroll', update, { passive: true })
    return () => {
      el.removeEventListener('scroll', update)
    }
  }, [])

  return (
    <ConversationContext.Provider
      value={{ scrollRef, isAtBottom, scrollToBottom }}
    >
      <div
        className={cn(
          'relative flex min-h-0 flex-1 flex-col overflow-hidden',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </ConversationContext.Provider>
  )
}

interface ConversationContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function ConversationContent({
  className,
  children,
  ...props
}: ConversationContentProps) {
  const { scrollRef } = useConversation()
  const endRef = React.useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new content is added
  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [children])

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div
        ref={scrollRef}
        className={cn('flex flex-col gap-4 p-4 pb-8', className)}
        {...props}
      >
        {children}
        <div ref={endRef} />
      </div>
    </ScrollArea>
  )
}

function ConversationScrollButton({
  className,
  ...props
}: React.HTMLAttributes<HTMLButtonElement>) {
  const { isAtBottom, scrollToBottom } = useConversation()

  if (isAtBottom) return null

  return (
    <Button
      variant="outline"
      size="icon"
      className={cn(
        'absolute bottom-20 left-1/2 -translate-x-1/2 rounded-full shadow-lg',
        className,
      )}
      onClick={scrollToBottom}
      {...props}
    >
      <ChevronDownIcon className="size-4" />
    </Button>
  )
}

export {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
  useConversation,
}
