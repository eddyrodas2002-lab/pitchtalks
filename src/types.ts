export type Screen =
  | 'home'
  | 'how-to-play'
  | 'settings'
  | 'themes'
  | 'setup'
  | 'game'

export type Settings = {
  turnSeconds: number
  soundEnabled: boolean
  musicEnabled: boolean
  musicVolume: number
}

export type Player = {
  id: string
  name: string
  color: string
  out: boolean
  outReason?: 'timeout' | 'repeat' | 'grammar'
}

export type WordEntry = {
  text: string
  /** null = theme starter word */
  playerId: string | null
}

/** 1 = down the player list, -1 = back toward the start */
export type TurnDirection = 1 | -1

export type GameState = {
  players: Player[]
  currentIndex: number
  direction: TurnDirection
  words: WordEntry[]
  /** How many leading words came from the theme starter (not player-added). */
  starterCount: number
  themeId: string
  starter: string
  winnerId: string | null
  lastOutMessage: string | null
}

export const DEFAULT_SETTINGS: Settings = {
  turnSeconds: 20,
  soundEnabled: true,
  musicEnabled: true,
  musicVolume: 70,
}

export const SETTINGS_KEY = 'pitchtalks-settings'
