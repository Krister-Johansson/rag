import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'chat-settings'
const DEFAULT_MODEL = 'anthropic/claude-3.5-sonnet'

interface ChatSettings {
  model: string
  useRag: boolean
}

const DEFAULT_SETTINGS: ChatSettings = { model: DEFAULT_MODEL, useRag: true }

function getStoredSettings(): ChatSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_SETTINGS
  }

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<ChatSettings>
      return {
        model: parsed.model ?? DEFAULT_MODEL,
        useRag: parsed.useRag ?? true,
      }
    }
  } catch {
    // Ignore parse errors
  }

  return DEFAULT_SETTINGS
}

function saveSettings(settings: ChatSettings): void {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Ignore storage errors
  }
}

export function useChatSettings() {
  // Always start with default settings to avoid hydration mismatch
  const [settings, setSettings] = useState<ChatSettings>(DEFAULT_SETTINGS)
  const [isHydrated, setIsHydrated] = useState(false)

  // Load from storage after hydration
  useEffect(() => {
    setSettings(getStoredSettings())
    setIsHydrated(true)
  }, [])

  const setModel = useCallback((model: string) => {
    setSettings((prev) => {
      const newSettings = { ...prev, model }
      saveSettings(newSettings)
      return newSettings
    })
  }, [])

  const setUseRag = useCallback((useRag: boolean) => {
    setSettings((prev) => {
      const newSettings = { ...prev, useRag }
      saveSettings(newSettings)
      return newSettings
    })
  }, [])

  const toggleRag = useCallback(() => {
    setSettings((prev) => {
      const newSettings = { ...prev, useRag: !prev.useRag }
      saveSettings(newSettings)
      return newSettings
    })
  }, [])

  return {
    model: settings.model,
    useRag: settings.useRag,
    setModel,
    setUseRag,
    toggleRag,
    isHydrated,
  }
}
