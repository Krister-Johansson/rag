import { DatabaseIcon } from 'lucide-react'
import type { ComponentProps, FormEvent, KeyboardEvent } from 'react'
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorFilteredList,
  ModelSelectorInput,
  ModelSelectorList,
  ModelSelectorName,
  ModelSelectorTrigger,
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

type OpenRouterModels = ComponentProps<
  typeof ModelSelectorFilteredList
>['models']

export function ChatPrompt({
  input,
  setInput,
  onSubmit,
  useRag,
  toggleRag,
  selectedModel,
  setSelectedModel,
  models,
  modelsLoading,
  modelSelectorOpen,
  setModelSelectorOpen,
  isSubmitting,
}: {
  input: string
  setInput: (value: string) => void
  onSubmit: (e: FormEvent | KeyboardEvent) => void
  useRag: boolean
  toggleRag: () => void
  selectedModel: string
  setSelectedModel: (value: string) => void
  models: OpenRouterModels
  modelsLoading: boolean
  modelSelectorOpen: boolean
  setModelSelectorOpen: (open: boolean) => void
  isSubmitting: boolean
}) {
  return (
    <div className="shrink-0 border-t p-4">
      <PromptInput onSubmit={onSubmit} className="mx-auto max-w-3xl">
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
                onSubmit(e)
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
            disabled={!input.trim() || isSubmitting}
            status={isSubmitting ? 'streaming' : 'ready'}
          />
        </PromptInputFooter>
      </PromptInput>
    </div>
  )
}
