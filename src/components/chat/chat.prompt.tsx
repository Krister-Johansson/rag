import { DatabaseIcon, Loader2Icon } from 'lucide-react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { OpenRouterModel } from '@/hooks/use-openrouter-models'
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorEmpty,
  ModelSelectorGroup,
  ModelSelectorInput,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorLogo,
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
  models: Array<OpenRouterModel>
  modelsLoading: boolean
  modelSelectorOpen: boolean
  setModelSelectorOpen: (open: boolean) => void
  isSubmitting: boolean
}) {
  return (
    <div className="shrink-0 border-t p-4">
      <PromptInput
        onSubmit={(_message, event) => onSubmit(event)}
        className="mx-auto max-w-3xl"
      >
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
            <PromptInputButton
              variant={useRag ? 'secondary' : 'ghost'}
              onClick={toggleRag}
            >
              <DatabaseIcon className="size-4" />
              <span>RAG</span>
            </PromptInputButton>
            <ModelSelector
              open={modelSelectorOpen}
              onOpenChange={setModelSelectorOpen}
            >
              <ModelSelectorTrigger asChild>
                <PromptInputButton size="xs">
                  {selectedModel.split('/').pop() || 'Select model'}
                </PromptInputButton>
              </ModelSelectorTrigger>
              <ModelSelectorContent>
                <ModelSelectorInput placeholder="Search models..." />
                <ModelSelectorList>
                  {modelsLoading ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <ModelSelectorGroup>
                      <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
                      {models.map((model) => {
                        const provider = model.id.split('/')[0] || ''
                        return (
                          <ModelSelectorItem
                            key={model.id}
                            value={model.id}
                            onSelect={() => {
                              setSelectedModel(model.id)
                              setModelSelectorOpen(false)
                            }}
                          >
                            <ModelSelectorLogo provider={provider} />
                            <ModelSelectorName>{model.name}</ModelSelectorName>
                          </ModelSelectorItem>
                        )
                      })}
                    </ModelSelectorGroup>
                  )}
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
