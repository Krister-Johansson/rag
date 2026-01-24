import { useSmoothText } from '@convex-dev/agent/react'
import { CopyIcon, RefreshCwIcon, SearchIcon } from 'lucide-react'
import { ChatSourcesWithLinks } from './chat.sources-with-links'
import type { ChatSource } from './chat.sources-with-links'
import type { UIMessage } from '@convex-dev/agent/react'
import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
} from '@/components/ai-elements/chain-of-thought'
import { Loader } from '@/components/ai-elements/loader'
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
} from '@/components/ai-elements/message'
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from '@/components/ai-elements/reasoning'

export function ChatMessageRenderer({
  message,
  onCopy,
  onRegenerate,
  isRegenerating,
}: {
  message: UIMessage
  onCopy: (content: string) => void
  onRegenerate: () => void
  isRegenerating: boolean
}) {
  const getReasoningText = (part: unknown): string => {
    if (!part || typeof part !== 'object') return ''
    const record = part as Record<string, unknown>

    if (typeof record.reasoning === 'string') return record.reasoning
    if (typeof record.text === 'string') return record.text
    if (typeof record.content === 'string') return record.content

    return ''
  }

  const isStreaming = message.status === 'streaming'

  if (message.role === 'user') {
    return (
      <Message from="user">
        <MessageContent>
          <MessageResponse variant="user">{message.text}</MessageResponse>
        </MessageContent>
      </Message>
    )
  }

  const parts = message.parts
  const toolParts = parts.filter(
    (p) => typeof p.type === 'string' && p.type.startsWith('tool-'),
  )
  const reasoningParts = parts.filter((p) => p.type === 'reasoning')

  const sources: Array<ChatSource> = []
  for (const part of toolParts) {
    const output = (part as { output?: string }).output
    if (!output) continue

    try {
      const result = typeof output === 'string' ? JSON.parse(output) : output
      if (result.sources) {
        sources.push(...result.sources)
      }
    } catch {
      // Ignore parse errors
    }
  }

  const fileIds = sources
    .map((s) => s.fileId)
    .filter((id): id is string => id !== null)

  return (
    <>
      {toolParts.length > 0 && (
        <ChainOfThought defaultOpen={isStreaming}>
          <ChainOfThoughtHeader />
          <ChainOfThoughtContent>
            {toolParts.map((part, index) => {
              const typedPart = part as {
                type: string
                input?: { query?: string }
                output?: string
                state?: string
              }
              const hasResult =
                typedPart.state === 'output-available' ||
                typedPart.state === 'done'

              let resultSources: Array<{ id: string; title: string }> = []
              if (hasResult && typedPart.output) {
                try {
                  const result =
                    typeof typedPart.output === 'string'
                      ? JSON.parse(typedPart.output)
                      : typedPart.output
                  resultSources = result.sources ?? []
                } catch {
                  // Ignore parse errors
                }
              }

              return (
                <ChainOfThoughtStep
                  key={index}
                  icon={SearchIcon}
                  label={`Searching: "${typedPart.input?.query ?? 'documents'}"`}
                  status={hasResult ? 'complete' : 'active'}
                >
                  {resultSources.length > 0 && (
                    <ChainOfThoughtSearchResults>
                      {resultSources.map((source) => (
                        <ChainOfThoughtSearchResult key={source.id}>
                          {source.title}
                        </ChainOfThoughtSearchResult>
                      ))}
                    </ChainOfThoughtSearchResults>
                  )}
                </ChainOfThoughtStep>
              )
            })}
          </ChainOfThoughtContent>
        </ChainOfThought>
      )}

      {sources.length > 0 && (
        <ChatSourcesWithLinks sources={sources} fileIds={fileIds} />
      )}

      {reasoningParts.length > 0 && (
        <Reasoning isStreaming={isStreaming} defaultOpen={isStreaming}>
          <ReasoningTrigger />
          <ReasoningContent>
            {reasoningParts
              .map((part) => getReasoningText(part))
              .filter((text) => text.length > 0)
              .map((text, i) => (
                <span key={i}>{text}</span>
              ))}
          </ReasoningContent>
        </Reasoning>
      )}

      <Message from="assistant">
        <MessageContent>
          <ChatAssistantMessageText
            message={message}
            isStreaming={isStreaming}
          />
        </MessageContent>
        <MessageActions>
          <MessageAction label="Copy" onClick={() => onCopy(message.text)}>
            <CopyIcon className="size-3" />
          </MessageAction>
          <MessageAction
            label="Regenerate"
            onClick={onRegenerate}
            disabled={isRegenerating}
          >
            <RefreshCwIcon className="size-3" />
          </MessageAction>
        </MessageActions>
      </Message>
    </>
  )
}

export function ChatStreamingLoaderRow() {
  return (
    <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
      <Loader size="sm" />
      <span>Generating response...</span>
    </div>
  )
}

function ChatAssistantMessageText({
  message,
  isStreaming,
}: {
  message: UIMessage
  isStreaming: boolean
}) {
  const [visibleText] = useSmoothText(message.text, {
    startStreaming: isStreaming,
  })
  return <MessageResponse>{visibleText}</MessageResponse>
}
