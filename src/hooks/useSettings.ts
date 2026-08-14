import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_SETTINGS, SETTINGS_KEY, type Settings } from '../types'

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw) as Partial<Settings>
    return {
      turnSeconds: clamp(
        Number(parsed.turnSeconds) || DEFAULT_SETTINGS.turnSeconds,
        5,
        60,
      ),
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : DEFAULT_SETTINGS.musicEnabled,
      musicVolume: clamp(
        Number.isFinite(Number(parsed.musicVolume))
          ? Number(parsed.musicVolume)
          : DEFAULT_SETTINGS.musicVolume,
        0,
        100,
      ),
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

export function useSettings() {
  const [settings, setSettingsState] = useState<Settings>(loadSettings)

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  }, [settings])

  const setSettings = useCallback((patch: Partial<Settings>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...patch }
      if (typeof next.turnSeconds === 'number') {
        next.turnSeconds = clamp(next.turnSeconds, 5, 60)
      }
      if (typeof next.musicVolume === 'number') {
        next.musicVolume = clamp(next.musicVolume, 0, 100)
      }
      return next
    })
  }, [])

  const resetSettings = useCallback(() => {
    setSettingsState(DEFAULT_SETTINGS)
  }, [])

  return { settings, setSettings, resetSettings }
}
