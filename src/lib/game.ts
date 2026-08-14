import type { GameState, Player, TurnDirection, WordEntry } from '../types'

/**
 * 12 obviously different colors — one visual family each.
 * No duplicate blues/greens/purples. Avoids peachy coral/orange so
 * chips stay visible on the app background.
 */
export const PLAYER_COLORS = [
  '#2563eb', // blue
  '#16a34a', // green
  '#7c3aed', // violet
  '#db2777', // pink
  '#0f766e', // teal
  '#c026d3', // magenta
  '#0f172a', // charcoal
  '#65a30d', // lime
  '#312e81', // deep indigo
  '#155e75', // dark cyan
  '#57534e', // stone gray
  '#9f1239', // deep rose
] as const

function normalizeHex(hex: string) {
  return hex.trim().toLowerCase()
}

/**
 * Always returns `count` unique colors. Locked seats keep their color when
 * still unique; new seats only receive unused palette colors.
 */
export function assignDistinctColors(
  count: number,
  rotation = 0,
  locked: string[] = [],
): string[] {
  const pool: string[] = [...PLAYER_COLORS]
  const total = Math.max(0, Math.min(count, pool.length))
  if (total === 0) return []

  const result: string[] = []
  const used = new Set<string>()

  for (const raw of locked) {
    if (result.length >= total) break
    const match = pool.find((c) => normalizeHex(c) === normalizeHex(raw))
    if (!match) continue
    const key = normalizeHex(match)
    if (used.has(key)) continue
    used.add(key)
    result.push(match)
  }

  let i = 0
  const n = pool.length
  while (result.length < total && i < n * 2) {
    const color = pool[((rotation % n) + n + i) % n]
    i += 1
    const key = normalizeHex(color)
    if (used.has(key)) continue
    used.add(key)
    result.push(color)
  }

  if (
    result.length < total ||
    new Set(result.map(normalizeHex)).size !== result.length
  ) {
    return pool.slice(0, total)
  }

  return result
}

export function createPlayers(names: string[], colors?: string[]): Player[] {
  const assigned = assignDistinctColors(
    names.length,
    0,
    colors && colors.length > 0 ? colors : [],
  )

  return names.map((name, i) => ({
    id: `p-${i}-${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim(),
    color: assigned[i],
    out: false,
  }))
}

export function activePlayers(players: Player[]) {
  return players.filter((p) => !p.out)
}

/**
 * Snake order: go 1→2→3…→n, then reverse back toward 1, then forward again.
 * End players are not repeated when direction flips.
 */
export function advanceTurn(
  players: Player[],
  fromIndex: number,
  direction: TurnDirection,
): { index: number; direction: TurnDirection } {
  const activeIdx = players
    .map((p, i) => (p.out ? -1 : i))
    .filter((i) => i >= 0)

  if (activeIdx.length === 0) return { index: fromIndex, direction }
  if (activeIdx.length === 1) {
    return { index: activeIdx[0], direction }
  }

  const pos = activeIdx.indexOf(fromIndex)

  if (pos === -1) {
    if (direction === 1) {
      const forward = activeIdx.find((i) => i > fromIndex)
      if (forward !== undefined) return { index: forward, direction: 1 }
      return {
        index: activeIdx[activeIdx.length - 2] ?? activeIdx[0],
        direction: -1,
      }
    }
    const backward = [...activeIdx].reverse().find((i) => i < fromIndex)
    if (backward !== undefined) return { index: backward, direction: -1 }
    return { index: activeIdx[1] ?? activeIdx[0], direction: 1 }
  }

  let dir: TurnDirection = direction
  let nextPos = pos + dir

  if (nextPos >= activeIdx.length) {
    dir = -1
    nextPos = activeIdx.length - 2
  } else if (nextPos < 0) {
    dir = 1
    nextPos = 1
  }

  return { index: activeIdx[nextPos], direction: dir }
}

export function normalizeWord(word: string) {
  return word.trim().toLowerCase().replace(/[^a-z']/g, '')
}

/** Letters + optional apostrophes only — no digits or symbols. */
export function isLettersOnly(raw: string) {
  const trimmed = raw.trim()
  if (!trimmed) return false
  return /^[a-zA-Z']+$/.test(trimmed) && /[a-zA-Z]/.test(trimmed)
}

export function isRepeat(words: WordEntry[], next: string) {
  const needle = normalizeWord(next)
  if (!needle) return false
  return words.some((w) => normalizeWord(w.text) === needle)
}

export function sentenceText(words: WordEntry[]) {
  return words.map((w) => w.text).join(' ')
}

export function eliminate(
  state: GameState,
  playerId: string,
  reason: Player['outReason'],
  message: string,
): GameState {
  const players = state.players.map((p) =>
    p.id === playerId ? { ...p, out: true, outReason: reason } : p,
  )
  const alive = activePlayers(players)
  if (alive.length <= 1) {
    return {
      ...state,
      players,
      winnerId: alive[0]?.id ?? null,
      lastOutMessage: message,
    }
  }

  const eliminatedCurrent = players[state.currentIndex]?.id === playerId
  if (!eliminatedCurrent && !players[state.currentIndex].out) {
    return {
      ...state,
      players,
      lastOutMessage: message,
    }
  }

  const next = advanceTurn(players, state.currentIndex, state.direction)
  return {
    ...state,
    players,
    currentIndex: next.index,
    direction: next.direction,
    lastOutMessage: message,
  }
}

export function reasonLabel(reason: Player['outReason']) {
  switch (reason) {
    case 'timeout':
      return 'Ran out of time'
    case 'repeat':
      return 'Repeated a word'
    case 'grammar':
      return 'Grammar foul'
    default:
      return 'Out'
  }
}
