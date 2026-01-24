import { Fragment } from 'react'
import {
  ChatMessageRenderer,
  ChatStreamingLoaderRow,
} from './chat.message-renderer'
import type { UIMessage } from '@convex-dev/agent/react'
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation'

export function ChatThread({
  messages,
  status,
  loadMore,
  onCopy,
  onRegenerate,
  isRegenerating,
}: {
  messages: Array<UIMessage>
  status: string
  loadMore: (numItems: number) => void
  onCopy: (content: string) => void
  onRegenerate: () => void
  isRegenerating: boolean
}) {
  return (
    <Conversation className="min-h-0 flex-1 overflow-hidden">
      <ConversationContent className="mx-auto w-full max-w-3xl px-4">
        {status === 'CanLoadMore' && (
          <button
            onClick={() => loadMore(20)}
            className="mb-4 text-sm text-muted-foreground hover:text-foreground"
          >
            Load more messages...
          </button>
        )}

        {messages.map((message, index) => {
          const isLastMessage = index === messages.length - 1
          const isWaitingForResponse =
            isLastMessage &&
            message.status === 'streaming' &&
            !message.text.trim()

          return (
            <Fragment key={message.key}>
              {isWaitingForResponse && <ChatStreamingLoaderRow />}
              {(!isWaitingForResponse || message.role === 'user') && (
                <ChatMessageRenderer
                  message={message}
                  onCopy={onCopy}
                  onRegenerate={onRegenerate}
                  isRegenerating={isRegenerating}
                />
              )}
            </Fragment>
          )
        })}
      </ConversationContent>
      <ConversationScrollButton />
    </Conversation>
  )
}
