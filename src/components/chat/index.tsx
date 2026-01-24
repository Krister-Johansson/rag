import { useUIMessages } from '@convex-dev/agent/react'
import { useNavigate } from '@tanstack/react-router'
import { useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import { useState } from 'react'
import { ChatEmptyState } from './chat.empty-state'
import { ChatPrompt } from './chat.prompt'
import { ChatThread } from './chat.thread'
import type { FormEvent } from 'react'
import { useOpenRouterModels } from '@/components/ai-elements/model-selector'
import { useChatSettings } from '@/hooks/use-chat-settings'

type OpenRouterModels = ReturnType<typeof useOpenRouterModels>['models']

export function Chat({ threadId }: { threadId?: string }) {
  const [input, setInput] = useState('')
  const [modelSelectorOpen, setModelSelectorOpen] = useState(false)

  const {
    model: selectedModel,
    useRag,
    setModel: setSelectedModel,
    toggleRag,
  } = useChatSettings()

  const { models, isLoading: modelsLoading } = useOpenRouterModels()

  const sendMessage = useMutation(api.chat.sendMessage)
  const regenerate = useMutation(api.chat.regenerateResponse)

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {threadId ? (
          <ChatThreadController
            threadId={threadId}
            input={input}
            setInput={setInput}
            useRag={useRag}
            selectedModel={selectedModel}
            sendMessage={sendMessage}
            regenerate={regenerate}
            models={models}
            modelsLoading={modelsLoading}
            modelSelectorOpen={modelSelectorOpen}
            setModelSelectorOpen={setModelSelectorOpen}
            toggleRag={toggleRag}
            setSelectedModel={setSelectedModel}
          />
        ) : (
          <ChatNewController
            input={input}
            setInput={setInput}
            useRag={useRag}
            selectedModel={selectedModel}
            sendMessage={sendMessage}
            models={models}
            modelsLoading={modelsLoading}
            modelSelectorOpen={modelSelectorOpen}
            setModelSelectorOpen={setModelSelectorOpen}
            toggleRag={toggleRag}
            setSelectedModel={setSelectedModel}
          />
        )}
      </main>
    </div>
  )
}

function ChatNewController({
  input,
  setInput,
  useRag,
  selectedModel,
  sendMessage,
  models,
  modelsLoading,
  modelSelectorOpen,
  setModelSelectorOpen,
  toggleRag,
  setSelectedModel,
}: {
  input: string
  setInput: (value: string) => void
  useRag: boolean
  selectedModel: string
  sendMessage: (args: {
    threadId?: string
    prompt: string
    model: string
    useRag: boolean
  }) => Promise<{ threadId: string; messageId: string }>
  models: OpenRouterModels
  modelsLoading: boolean
  modelSelectorOpen: boolean
  setModelSelectorOpen: (open: boolean) => void
  toggleRag: () => void
  setSelectedModel: (value: string) => void
}) {
  const navigate = useNavigate()
  const [isCreatingThread, setIsCreatingThread] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isCreatingThread) return

    setIsCreatingThread(true)
    try {
      const result = await sendMessage({
        prompt: input,
        model: selectedModel,
        useRag,
      })
      if (result.threadId) {
        setInput('')
        navigate({
          to: '/chat/$threadId',
          params: { threadId: result.threadId },
        })
      }
    } finally {
      setIsCreatingThread(false)
    }
  }

  return (
    <>
      <ChatEmptyState onSuggestionClick={(text) => setInput(text)} />
      <ChatPrompt
        input={input}
        setInput={setInput}
        onSubmit={handleSubmit}
        useRag={useRag}
        toggleRag={toggleRag}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        models={models}
        modelsLoading={modelsLoading}
        modelSelectorOpen={modelSelectorOpen}
        setModelSelectorOpen={setModelSelectorOpen}
        isSubmitting={isCreatingThread}
      />
    </>
  )
}

function ChatThreadController({
  threadId,
  input,
  setInput,
  useRag,
  selectedModel,
  sendMessage,
  regenerate,
  models,
  modelsLoading,
  modelSelectorOpen,
  setModelSelectorOpen,
  toggleRag,
  setSelectedModel,
}: {
  threadId: string
  input: string
  setInput: (value: string) => void
  useRag: boolean
  selectedModel: string
  sendMessage: (args: {
    threadId?: string
    prompt: string
    model: string
    useRag: boolean
  }) => Promise<{ threadId: string; messageId: string }>
  regenerate: (args: {
    threadId: string
    model: string
    useRag: boolean
  }) => Promise<{ messageId: string }>
  models: OpenRouterModels
  modelsLoading: boolean
  modelSelectorOpen: boolean
  setModelSelectorOpen: (open: boolean) => void
  toggleRag: () => void
  setSelectedModel: (value: string) => void
}) {
  const {
    results: messages,
    status,
    loadMore,
  } = useUIMessages(
    api.chat.listThreadMessages,
    { threadId },
    { initialNumItems: 50, stream: true },
  )

  const isStreaming = messages.some((m) => m.status === 'streaming')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isStreaming) return

    const prompt = input
    setInput('')
    await sendMessage({ threadId, prompt, model: selectedModel, useRag })
  }

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const handleRegenerate = async () => {
    if (isStreaming) return
    await regenerate({ threadId, model: selectedModel, useRag })
  }

  return (
    <>
      <ChatThread
        messages={messages}
        status={status}
        loadMore={loadMore}
        onCopy={handleCopy}
        onRegenerate={handleRegenerate}
        isRegenerating={isStreaming}
      />
      <ChatPrompt
        input={input}
        setInput={setInput}
        onSubmit={handleSubmit}
        useRag={useRag}
        toggleRag={toggleRag}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        models={models}
        modelsLoading={modelsLoading}
        modelSelectorOpen={modelSelectorOpen}
        setModelSelectorOpen={setModelSelectorOpen}
        isSubmitting={isStreaming}
      />
    </>
  )
}
