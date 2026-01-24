import {
  Outlet,
  createFileRoute,
  useMatch,
  useNavigate,
} from '@tanstack/react-router'
import { useMutation } from 'convex/react'
import { DatabaseIcon } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../convex/_generated/api'
import type { FormEvent } from 'react'
import { useChatSettings } from '@/hooks/use-chat-settings'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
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
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorFilteredList,
  ModelSelectorInput,
  ModelSelectorList,
  ModelSelectorName,
  ModelSelectorTrigger,
  useOpenRouterModels,
} from '@/components/ai-elements/model-selector'

export const Route = createFileRoute('/chat')({ component: ChatLayout })

// Layout component that renders either the child route or the empty state
function ChatLayout() {
  // Check if we have a child route (threadId)
  const childMatch = useMatch({ from: '/chat/$threadId', shouldThrow: false })

  // If there's a child route, render it
  if (childMatch) {
    return <Outlet />
  }

  // Otherwise, show the new chat page
  return <ChatPage />
}

function ChatPage() {
  const navigate = useNavigate()
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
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

  // Send message mutation - creates thread and redirects
  const sendMessage = useMutation(api.chat.sendMessage)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    setIsLoading(true)

    try {
      // Send message without threadId - will create a new thread
      const result = await sendMessage({
        prompt: input,
        model: selectedModel,
        useRag,
      })

      // Navigate to the new thread
      if (result.threadId) {
        navigate({
          to: '/chat/$threadId',
          params: { threadId: result.threadId },
        })
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <EmptyState onSuggestionClick={(text) => setInput(text)} />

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
                disabled={!input.trim() || isLoading}
                status={isLoading ? 'streaming' : 'ready'}
              />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </main>
    </div>
  )
}

// Empty state component
function EmptyState({
  onSuggestionClick,
}: {
  onSuggestionClick: (text: string) => void
}) {
  const suggestions = [
    'What are the employee benefits?',
    'Summarize IT security policies',
    'Who do I contact for HR questions?',
  ]

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <DatabaseIcon />
        </EmptyMedia>
        <EmptyTitle>Start a conversation</EmptyTitle>
        <EmptyDescription>
          Ask questions about your documents and the AI will answer based on your
          ingested content.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => onSuggestionClick(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      </EmptyContent>
    </Empty>
  )
}
