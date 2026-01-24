import { useSmoothText, useUIMessages } from '@convex-dev/agent/react'
import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery } from 'convex/react'
import { CopyIcon, DatabaseIcon, RefreshCwIcon, SearchIcon } from 'lucide-react'
import { Fragment, useState } from 'react'
import { api } from '../../convex/_generated/api'
import type { FormEvent } from 'react'
import type { UIMessage } from '@convex-dev/agent/react'
import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
} from '@/components/ai-elements/chain-of-thought'
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation'
import { Loader } from '@/components/ai-elements/loader'
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
} from '@/components/ai-elements/message'
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorFilteredList,
  ModelSelectorInput,
  ModelSelectorList,
  ModelSelectorName,
  ModelSelectorTrigger,
  useOpenRouterModels,
} from '@/components/ai-elements/model-selector'
import {
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from '@/components/ai-elements/prompt-input'
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from '@/components/ai-elements/reasoning'
import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from '@/components/ai-elements/sources'
import { useChatSettings } from '@/hooks/use-chat-settings'

export const Route = createFileRoute('/chat/$threadId')({
  component: ChatThreadPage,
})

function ChatThreadPage() {
  const { threadId } = Route.useParams()
  const [input, setInput] = useState('')
  const [modelSelectorOpen, setModelSelectorOpen] = useState(false)

  // Use persisted chat settings
  const {
    model: selectedModel,
    useRag,
    setModel: setSelectedModel,
    toggleRag,
  } = useChatSettings()

  // Fetch models from OpenRouter
  const { models, isLoading: modelsLoading } = useOpenRouterModels()

  // Load messages with streaming
  const {
    results: messages,
    status,
    loadMore,
  } = useUIMessages(
    api.chat.listThreadMessages,
    { threadId },
    { initialNumItems: 50, stream: true },
  )

  // Send message with optimistic update
  const sendMessageMutation = useMutation(api.chat.sendMessage)
  const regenerateMutation = useMutation(api.chat.regenerateResponse)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const prompt = input
    setInput('')

    await sendMessageMutation({
      threadId,
      prompt,
      model: selectedModel,
      useRag,
    })
  }

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const handleRegenerate = async () => {
    if (isStreaming) return
    await regenerateMutation({
      threadId,
      model: selectedModel,
      useRag,
    })
  }

  // Check if any message is currently streaming
  const isStreaming = messages.some((m) => m.status === 'streaming')

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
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
                  {/* Show loading indicator before streaming message with no content yet */}
                  {isWaitingForResponse && (
                    <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                      <Loader size="sm" />
                      <span>Generating response...</span>
                    </div>
                  )}
                  {/* Only render message if it has content or is not streaming */}
                  {(!isWaitingForResponse || message.role === 'user') && (
                    <MessageRenderer
                      message={message}
                      onCopy={handleCopy}
                      onRegenerate={handleRegenerate}
                      isRegenerating={isStreaming}
                    />
                  )}
                </Fragment>
              )
            })}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        {/* Input */}
        <div className="shrink-0 border-t p-4">
          <PromptInput onSubmit={handleSubmit} className="mx-auto max-w-3xl">
            <PromptInputBody>
              <PromptInputTextarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  useRag
                    ? 'Ask about your documents...'
                    : 'Chat without document search...'
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit(e)
                  }
                }}
              />
            </PromptInputBody>
            <PromptInputFooter>
              <PromptInputTools>
                <PromptInputButton active={useRag} onClick={toggleRag}>
                  <DatabaseIcon className="size-4" />
                  <span>RAG</span>
                </PromptInputButton>
                <ModelSelector
                  value={selectedModel}
                  onValueChange={setSelectedModel}
                  open={modelSelectorOpen}
                  onOpenChange={setModelSelectorOpen}
                >
                  <ModelSelectorTrigger>
                    <ModelSelectorName>
                      {selectedModel.split('/').pop() || 'Select model'}
                    </ModelSelectorName>
                  </ModelSelectorTrigger>
                  <ModelSelectorContent>
                    <ModelSelectorInput placeholder="Search models..." />
                    <ModelSelectorList>
                      <ModelSelectorFilteredList
                        models={models}
                        isLoading={modelsLoading}
                      />
                    </ModelSelectorList>
                  </ModelSelectorContent>
                </ModelSelector>
              </PromptInputTools>
              <PromptInputSubmit
                disabled={!input.trim() || isStreaming}
                status={isStreaming ? 'streaming' : 'ready'}
              />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </main>
    </div>
  )
}

// Message renderer component that maps UIMessage parts to UI components
function MessageRenderer({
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

  // Assistant message - render parts
  const parts = message.parts
  // Tool parts have type like "tool-searchDocuments" (tool-${toolName})
  const toolParts = parts.filter(
    (p) => typeof p.type === 'string' && p.type.startsWith('tool-'),
  )
  const reasoningParts = parts.filter((p) => p.type === 'reasoning')

  // Extract sources from tool results (including fileId for download links)
  const sources: Array<{ id: string; title: string; fileId: string | null }> =
    []
  for (const part of toolParts) {
    // Tool parts have input/output instead of toolInvocation.args/result
    const output = (part as { output?: string }).output
    if (output) {
      try {
        const result = typeof output === 'string' ? JSON.parse(output) : output
        if (result.sources) {
          sources.push(...result.sources)
        }
      } catch {
        // Ignore parse errors
      }
    }
  }

  // Get unique file IDs for fetching download URLs
  // Filter out null/undefined fileIds (from old messages before the update)
  const fileIds = sources
    .map((s) => s.fileId)
    .filter((id): id is string => id !== null)

  return (
    <>
      {/* Chain of Thought - Tool invocations */}
      {toolParts.length > 0 && (
        <ChainOfThought defaultOpen={isStreaming}>
          <ChainOfThoughtHeader />
          <ChainOfThoughtContent>
            {toolParts.map((part, index) => {
              // Tool parts have input/output directly on the part
              const typedPart = part as {
                type: string
                input?: { query?: string }
                output?: string
                state?: string
              }
              const hasResult =
                typedPart.state === 'output-available' ||
                typedPart.state === 'done'

              // Parse the result to get sources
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

      {/* Sources with download links */}
      {sources.length > 0 && (
        <SourcesWithLinks sources={sources} fileIds={fileIds} />
      )}

      {/* Reasoning */}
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

      {/* Assistant Message */}
      <Message from="assistant">
        <MessageContent>
          <AssistantMessageText message={message} isStreaming={isStreaming} />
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

// Component for streaming text with smooth animation
function AssistantMessageText({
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

// Component that renders sources with download links
function SourcesWithLinks({
  sources,
  fileIds,
}: {
  sources: Array<{ id: string; title: string; fileId: string | null }>
  fileIds: Array<string>
}) {
  // Fetch download URLs for all file IDs
  const fileUrls = useQuery(
    api.files.getFileUrls,
    fileIds.length > 0 ? { fileIds } : 'skip',
  )

  return (
    <Sources defaultOpen={false}>
      <SourcesTrigger count={sources.length} />
      <SourcesContent>
        {sources.map((source) => {
          const downloadUrl =
            source.fileId && fileUrls ? fileUrls[source.fileId] : null
          return (
            <Source
              key={source.id}
              title={source.title}
              href={downloadUrl ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              download
            />
          )
        })}
      </SourcesContent>
    </Sources>
  )
}
