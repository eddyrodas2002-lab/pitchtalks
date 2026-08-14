import { useEffect, useMemo, useState } from 'react'
import { loadDictionary } from '../lib/dictionary'
import { assignDistinctColors } from '../lib/game'
import { ensureMicPermission, isMicSupported } from '../lib/speech'

type Props = {
  onStart: (names: string[], colors: string[]) => void
  onBack: () => void
  /** When set (Play-again session), reuse these instead of minting new ones */
  initialColors?: string[] | null
  initialNames?: string[]
}

export function Setup({
  onStart,
  onBack,
  initialColors,
  initialNames,
}: Props) {
  const [names, setNames] = useState<string[]>(
    () => initialNames ?? ['', ''],
  )
  const [dictReady, setDictReady] = useState(false)
  const [starting, setStarting] = useState(false)
  const [colorRotation] = useState(() =>
    Math.floor(Math.random() * 1000),
  )

  const slotColors = useMemo(
    () => assignDistinctColors(names.length, colorRotation, initialColors ?? []),
    [names.length, colorRotation, initialColors],
  )

  const trimmed = names
    .map((n, i) => ({ name: n.trim(), color: slotColors[i] }))
    .filter((p) => p.name)
  const canStart = trimmed.length >= 2
  const hasDupes =
    new Set(trimmed.map((p) => p.name.toLowerCase())).size !== trimmed.length

  useEffect(() => {
    let cancelled = false
    loadDictionary().then(() => {
      if (!cancelled) setDictReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  function update(i: number, value: string) {
    setNames((prev) => prev.map((n, idx) => (idx === i ? value : n)))
  }

  function addPlayer() {
    if (names.length >= 12) return
    setNames((prev) => [...prev, ''])
  }

  function removePlayer(i: number) {
    if (names.length <= 2) return
    setNames((prev) => prev.filter((_, idx) => idx !== i))
  }

  async function handleStart() {
    if (!canStart || hasDupes || starting) return
    setStarting(true)
    if (isMicSupported()) {
      await ensureMicPermission()
    }
    await loadDictionary()
    onStart(
      trimmed.map((p) => p.name),
      trimmed.map((p) => p.color),
    )
  }

  return (
    <section className="screen panel-screen">
      <header className="panel-header">
        <button type="button" className="btn btn-text" onClick={onBack}>
          ← Back
        </button>
        <h2>Players</h2>
      </header>

      <div className="panel-body setup-body">
        <p className="lede">
          Add at least two players. The swatch is their color for this match.
        </p>

        <ul className="player-fields">
          {names.map((name, i) => (
            <li key={i}>
              <span
                className="player-swatch setup-swatch"
                style={{ background: slotColors[i] }}
                title="Player color"
                aria-hidden
              />
              <label className="sr-only" htmlFor={`player-${i}`}>
                Player {i + 1}
              </label>
              <input
                id={`player-${i}`}
                className="text-input"
                placeholder={`Player ${i + 1}`}
                value={name}
                maxLength={20}
                autoComplete="off"
                onChange={(e) => update(i, e.target.value)}
              />
              {names.length > 2 && (
                <button
                  type="button"
                  className="btn-icon"
                  aria-label={`Remove player ${i + 1}`}
                  onClick={() => removePlayer(i)}
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>

        {names.length < 12 && (
          <button type="button" className="btn btn-ghost" onClick={addPlayer}>
            + Add player
          </button>
        )}

        {hasDupes && (
          <p className="form-error" role="alert">
            Player names must be unique.
          </p>
        )}

        <button
          type="button"
          className="btn btn-primary"
          disabled={!canStart || hasDupes || starting || !dictReady}
          onClick={() => void handleStart()}
        >
          {starting || !dictReady ? 'Loading words…' : 'Start game'}
        </button>
      </div>
    </section>
  )
}
