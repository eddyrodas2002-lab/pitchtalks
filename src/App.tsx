import { useState } from 'react'
import { Game } from './components/Game'
import { Home } from './components/Home'
import { HowToPlay } from './components/HowToPlay'
import { SettingsScreen } from './components/SettingsScreen'
import { Setup } from './components/Setup'
import { ThemeSelect } from './components/ThemeSelect'
import { getTheme, pickStarter, starterWords } from './data/themes'
import { useSettings } from './hooks/useSettings'
import { createPlayers } from './lib/game'
import { useBackgroundMusic } from './lib/music'
import type { GameState, Screen } from './types'
import type { ThemeId } from './data/themes'
import './App.css'

type RoundConfig = {
  themeId: ThemeId
  starter: string
  names: string[]
  colors?: string[]
}

type MatchRoster = {
  names: string[]
  colors: string[]
}

function freshGame(config: RoundConfig): GameState {
  const starter = starterWords(config.starter)
  return {
    players: createPlayers(config.names, config.colors),
    currentIndex: 0,
    direction: 1,
    words: starter.map((text) => ({ text, playerId: null })),
    starterCount: starter.length,
    themeId: config.themeId,
    starter: config.starter,
    winnerId: null,
    lastOutMessage: null,
  }
}

export default function App() {
  const { settings, setSettings, resetSettings } = useSettings()
  useBackgroundMusic(settings.musicEnabled, settings.musicVolume)
  const [screen, setScreen] = useState<Screen>('home')
  const [themeId, setThemeId] = useState<ThemeId>('animals')
  const [starter, setStarter] = useState('')
  const [game, setGame] = useState<GameState | null>(null)
  /** Sticky until Home / brand-new Play — Play again reuses these colors */
  const [matchRoster, setMatchRoster] = useState<MatchRoster | null>(null)

  function startRound(
    nextNames: string[],
    colors: string[],
    nextTheme = themeId,
    nextStarter = starter,
  ) {
    setMatchRoster({ names: nextNames, colors })
    setThemeId(nextTheme)
    setStarter(nextStarter)
    setGame(
      freshGame({
        themeId: nextTheme,
        starter: nextStarter,
        names: nextNames,
        colors,
      }),
    )
    setScreen('game')
  }

  function beginNewGame() {
    setMatchRoster(null)
    setGame(null)
    setScreen('themes')
  }

  return (
    <div className="app-shell">
      {screen === 'home' && (
        <Home
          onPlay={beginNewGame}
          onHowTo={() => setScreen('how-to-play')}
          onSettings={() => setScreen('settings')}
        />
      )}
      {screen === 'how-to-play' && (
        <HowToPlay onBack={() => setScreen('home')} />
      )}
      {screen === 'settings' && (
        <SettingsScreen
          settings={settings}
          onChange={setSettings}
          onReset={resetSettings}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'themes' && (
        <ThemeSelect
          initialThemeId={themeId}
          initialStarter={starter || undefined}
          onBack={() => {
            setMatchRoster(null)
            setScreen('home')
          }}
          onContinue={(id, nextStarter) => {
            setThemeId(id)
            setStarter(nextStarter)
            setScreen('setup')
          }}
        />
      )}
      {screen === 'setup' && (
        <Setup
          key={matchRoster ? 'session-setup' : `new-setup-${themeId}`}
          initialColors={matchRoster?.colors}
          initialNames={matchRoster?.names}
          onStart={(playerNames, colors) => startRound(playerNames, colors)}
          onBack={() => setScreen('themes')}
        />
      )}
      {screen === 'game' && game && (
        <Game
          key={`${game.themeId}-${game.starter}-${game.players.map((p) => p.id).join('-')}`}
          initial={game}
          settings={settings}
          onExit={() => {
            setMatchRoster(null)
            setGame(null)
            setScreen('home')
          }}
          onPlayAgain={(playerNames) => {
            const theme = getTheme(themeId)
            const nextStarter = pickStarter(theme, starter)
            const colors =
              matchRoster?.colors ?? game.players.map((p) => p.color)
            startRound(playerNames, colors, themeId, nextStarter)
          }}
          onChangeTheme={() => {
            setGame(null)
            setScreen('themes')
          }}
        />
      )}
    </div>
  )
}
