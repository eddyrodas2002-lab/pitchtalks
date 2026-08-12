import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import {
  activePlayers,
  advanceTurn,
  eliminate,
  isRepeat,
} from '../lib/game'
import { checkWord, loadDictionary } from '../lib/dictionary'
import { getTheme } from '../data/themes'
import { celebrateWin } from '../lib/celebrate'
import { isSpeechSupported, listenForWord } from '../lib/speech'
import { playOut, playSubmit, playTick, playWin } from '../lib/sound'
import type { GameState, Settings } from '../types'
import type { ThemeId } from '../data/themes'

const MIN_TURN_SECONDS = 3
const TURN_SHRINK_PER_ROUND = 1

type Props = {
  initial: GameState
  settings: Settings
  onExit: () => void
  onPlayAgain: (names: string[]) => void
  onChangeTheme: () => void
}

export function Game({
  initial,
  settings,
  onExit,
  onPlayAgain,
  onChangeTheme,
}: Props) {
  const [state, setState] = useState(initial)
  const [turnLimit, setTurnLimit] = useState(settings.turnSeconds)
  const [spokenThisRound, setSpokenThisRound] = useState<string[]>([])
  const [secondsLeft, setSecondsLeft] = useState(settings.turnSeconds)
  const [draft, setDraft] = useState('')
  const [flash, setFlash] = useState<string | null>(null)
  const [dictReady, setDictReady] = useState(false)
  const [listening, setListening] = useState(false)
  const [micAvailable] = useState(() => isSpeechSupported())
  const inputRef = useRef<HTMLInputElement>(null)
  const wonSoundPlayed = useRef(false)
  const timingOut = useRef(false)
  const stopListenRef = useRef<(() => void) | null>(null)
  const stateRef = useRef(state)
  const turnLimitRef = useRef(turnLimit)
  const spokenRef = useRef(spokenThisRound)
  stateRef.current = state
  turnLimitRef.current = turnLimit
  spokenRef.current = spokenThisRound

  const current = state.players[state.currentIndex]
  const alive = activePlayers(state.players)
  const theme = getTheme(state.themeId as ThemeId)
  const winner = state.winnerId
    ? state.players.find((p) => p.id === state.winnerId)
    : null
  const urgent = secondsLeft <= 5 && !winner
  const turnKey = `${state.currentIndex}-${state.words.length}-${state.players.filter((p) => p.out).length}`

  useEffect(() => {
    let cancelled = false
    loadDictionary().then(() => {
      if (!cancelled) setDictReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    stopListenRef.current?.()
    stopListenRef.current = null
    setListening(false)

    if (winner || !dictReady) return
    timingOut.current = false
    setSecondsLeft(turnLimit)
    setDraft('')
    const t = window.setTimeout(() => inputRef.current?.focus(), 50)
    return () => clearTimeout(t)
  }, [turnKey, turnLimit, winner, dictReady])

  useEffect(() => {
    if (winner) {
      if (!wonSoundPlayed.current) {
        wonSoundPlayed.current = true
        if (settings.soundEnabled) playWin()
        celebrateWin()
      }
      return
    }

    if (!dictReady) return

    if (secondsLeft <= 0) {
      if (timingOut.current) return
      timingOut.current = true
      const player = current
      if (settings.soundEnabled) playOut()
      setFlash(`${player.name} is out — timed out`)
      setState((s) =>
        eliminate(
          s,
          s.players[s.currentIndex].id,
          'timeout',
          `${player.name} timed out`,
        ),
      )
      return
    }

    const id = window.setTimeout(() => {
      setSecondsLeft((s) => s - 1)
      if (settings.soundEnabled && secondsLeft <= 5) playTick()
    }, 1000)
    return () => clearTimeout(id)
  }, [secondsLeft, winner, current, settings.soundEnabled, dictReady])

  useEffect(() => {
    if (!flash) return
    const id = window.setTimeout(() => setFlash(null), 2200)
    return () => clearTimeout(id)
  }, [flash])

  useEffect(() => {
    return () => {
      stopListenRef.current?.()
    }
  }, [])

  function submitWord(raw?: string) {
    const s = stateRef.current
    const player = s.players[s.currentIndex]
    if (s.winnerId || !player || player.out || !dictReady) return
    const word = (raw ?? draft).trim()
    if (!word) return

    const check = checkWord(word)
    if (check === 'chars') {
      setFlash('Letters only — no numbers or symbols')
      return
    }
    if (check !== 'ok') {
      setDraft(word)
      setFlash(`“${word}” isn’t in the word list — try again`)
      return
    }

    if (isRepeat(s.words, word)) {
      if (settings.soundEnabled) playOut()
      setFlash(`${player.name} is out — “${word}” was already used. Next player!`)
      setState((prev) =>
        eliminate(
          prev,
          player.id,
          'repeat',
          `${player.name} repeated “${word}”`,
        ),
      )
      setDraft('')
      return
    }

    if (settings.soundEnabled) playSubmit()

    const spoken = spokenRef.current.includes(player.id)
      ? spokenRef.current
      : [...spokenRef.current, player.id]
    const aliveIds = activePlayers(s.players).map((p) => p.id)
    const roundComplete = aliveIds.every((id) => spoken.includes(id))

    if (roundComplete) {
      const nextLimit = Math.max(
        MIN_TURN_SECONDS,
        turnLimitRef.current - TURN_SHRINK_PER_ROUND,
      )
      setTurnLimit(nextLimit)
      setSpokenThisRound([])
      if (nextLimit < turnLimitRef.current) {
        setFlash(`Round clear — turns now ${nextLimit}s`)
      } else {
        setFlash(`Round clear — turns locked at ${MIN_TURN_SECONDS}s`)
      }
    } else {
      setSpokenThisRound(spoken)
    }

    setState((prev) => {
      const next = advanceTurn(prev.players, prev.currentIndex, prev.direction)
      return {
        ...prev,
        words: [
          ...prev.words,
          { text: word, playerId: player.id },
        ],
        currentIndex: next.index,
        direction: next.direction,
        lastOutMessage: null,
      }
    })
    setDraft('')
  }

  async function toggleMic() {
    if (!micAvailable || !dictReady || winner) return

    if (listening) {
      stopListenRef.current?.()
      stopListenRef.current = null
      setListening(false)
      return
    }

    setListening(true)
    setFlash('Listening… say one word')
    const session = listenForWord()
    stopListenRef.current = session.stop

    const result = await session.done
    stopListenRef.current = null
    setListening(false)

    if (result.ok) {
      setDraft(result.word)
      submitWord(result.word)
      return
    }

    if (result.error === 'aborted' || result.error === 'ended') return
    if (result.error === 'not-allowed') {
      setFlash('Mic blocked — allow microphone access, or type instead')
      return
    }
    if (result.error === 'no-speech' || result.error === 'empty') {
      setFlash('Didn’t catch that — tap the mic and try again')
      return
    }
    if (result.error === 'unsupported') {
      setFlash('Speech isn’t supported in this browser — type instead')
      return
    }
    setFlash('Mic hiccup — type your word instead')
  }

  function callGrammar() {
    if (winner || !current || current.out) return
    if (settings.soundEnabled) playOut()
    setFlash(`${current.name} is out — grammar foul`)
    setState((s) =>
      eliminate(
        s,
        current.id,
        'grammar',
        `${current.name} got a grammar foul`,
      ),
    )
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      submitWord()
    }
  }

  if (winner) {
    const wordsByPlayer = new Map<string, number>()
    for (const w of state.words) {
      if (!w.playerId) continue
      wordsByPlayer.set(w.playerId, (wordsByPlayer.get(w.playerId) ?? 0) + 1)
    }

    return (
      <section className="screen game-screen game-over">
        <p className="game-kicker">Winner · {theme.name}</p>
        <h2 className="winner-name" style={{ color: winner.color }}>
          {winner.name}
        </h2>
        <p className="winner-sub">Last voice standing</p>

        {state.words.length > 0 && (
          <blockquote className="sentence-final">
            {state.words.map((w, i) => {
              const owner = w.playerId
                ? state.players.find((p) => p.id === w.playerId)
                : null
              return (
                <span
                  key={`${w.text}-${i}`}
                  className={`sentence-word ${owner ? '' : 'is-starter'}`}
                  style={owner ? { color: owner.color } : undefined}
                >
                  {w.text}
                </span>
              )
            })}
          </blockquote>
        )}

        <ul className="roster">
          {state.players.map((p) => {
            const count = wordsByPlayer.get(p.id) ?? 0
            return (
              <li key={p.id} className={p.out ? 'is-out' : 'is-alive'}>
                <span className="roster-name">
                  <span
                    className="player-swatch"
                    style={{ background: p.color }}
                    aria-hidden
                  />
                  {p.name}
                </span>
                <span className="roster-words">
                  {count} {count === 1 ? 'word' : 'words'}
                </span>
              </li>
            )
          })}
        </ul>

        <div className="game-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onPlayAgain(state.players.map((p) => p.name))}
          >
            Play again
          </button>
          <button type="button" className="btn btn-ghost" onClick={onChangeTheme}>
            Change theme
          </button>
          <button type="button" className="btn btn-text" onClick={onExit}>
            Home
          </button>
        </div>
      </section>
    )
  }

  const progress = turnLimit > 0 ? (secondsLeft / turnLimit) * 100 : 0

  return (
    <section className="screen game-screen">
      <header className="game-top">
        <button type="button" className="btn btn-text" onClick={onExit}>
          End
        </button>
        <span className="theme-pill">{theme.name}</span>
        <span className="alive-count">{alive.length} in</span>
      </header>

      {flash && (
        <div className="flash" role="status">
          {flash}
        </div>
      )}

      <div className={`timer ${urgent ? 'is-urgent' : ''}`}>
        <div
          className="timer-ring"
          style={{ '--progress': `${progress}%` } as CSSProperties}
        />
        <span className="timer-num">{secondsLeft}</span>
      </div>
      <p className="turn-limit-hint">
        {turnLimit}s per turn
        {turnLimit > MIN_TURN_SECONDS ? ' · speeds up each round' : ' · minimum'}
      </p>

      <p className="turn-label">
        <span className="turn-name" style={{ color: current.color }}>
          {current.name}
        </span>
        <span> — your word</span>
      </p>

      <div className="sentence" aria-live="polite">
        {state.words.length === 0 ? (
          <span className="sentence-empty">Sentence starts here…</span>
        ) : (
          <p className="sentence-line">
            {state.words.map((w, i) => {
              const owner = w.playerId
                ? state.players.find((p) => p.id === w.playerId)
                : null
              return (
                <span
                  key={`${w.text}-${i}`}
                  className={[
                    'sentence-word',
                    owner ? '' : 'is-starter',
                    i === state.words.length - 1 ? 'is-latest' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={
                    owner
                      ? {
                          color: owner.color,
                          ['--word-color' as string]: owner.color,
                        }
                      : undefined
                  }
                >
                  {w.text}
                </span>
              )
            })}
            <span className="sentence-cursor" aria-hidden>
              _
            </span>
          </p>
        )}
      </div>

      <div className="word-entry">
        {micAvailable ? (
          <button
            type="button"
            className={`btn-mic ${listening ? 'is-listening' : ''}`}
            aria-label={listening ? 'Stop listening' : 'Speak a word'}
            aria-pressed={listening}
            disabled={!dictReady}
            onClick={() => void toggleMic()}
          >
            <MicIcon />
          </button>
        ) : null}
        <input
          ref={inputRef}
          className="text-input word-input"
          placeholder={
            !dictReady
              ? 'Loading words…'
              : micAvailable
                ? 'Type or tap mic'
                : 'Type one word'
          }
          value={draft}
          maxLength={32}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          disabled={!dictReady}
          onChange={(e) =>
            setDraft(e.target.value.replace(/[^a-zA-Z']/g, ''))
          }
          onKeyDown={handleKey}
        />
        <button
          type="button"
          className="btn btn-primary"
          disabled={!dictReady || !draft.trim()}
          onClick={() => submitWord()}
        >
          Say it
        </button>
      </div>

      {!micAvailable && (
        <p className="mic-hint">
          Mic needs Chrome or Edge — Firefox doesn’t support speech recognition.
          Typing still works.
        </p>
      )}

      <button type="button" className="btn btn-danger" onClick={callGrammar}>
        Grammar foul
      </button>

      <p className="turn-order-hint" aria-live="polite">
        Order {state.direction === 1 ? '↓ down the list' : '↑ back to the start'}
      </p>

      <ul className="roster compact">
        {state.players.map((p, i) => (
          <li
            key={p.id}
            className={[
              p.out ? 'is-out' : 'is-alive',
              i === state.currentIndex ? 'is-current' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={
              {
                ['--player-color' as string]: p.color,
              }
            }
          >
            <span
              className="player-swatch"
              style={{ background: p.color }}
              aria-hidden
            />
            {p.name}
          </li>
        ))}
      </ul>
    </section>
  )
}

function MicIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 15Z"
        fill="currentColor"
      />
      <path
        d="M7 11.5a5 5 0 0 0 10 0M12 16.5V20M9 20h6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
