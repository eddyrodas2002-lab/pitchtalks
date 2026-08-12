import { useMemo, useState, type CSSProperties } from 'react'
import {
  pickStarter,
  THEMES,
  type Theme,
  type ThemeId,
} from '../data/themes'

type Props = {
  onContinue: (themeId: ThemeId, starter: string) => void
  onBack: () => void
  initialThemeId?: ThemeId
  initialStarter?: string
}

export function ThemeSelect({
  onContinue,
  onBack,
  initialThemeId,
  initialStarter,
}: Props) {
  const [themeId, setThemeId] = useState<ThemeId>(
    initialThemeId ?? THEMES[0].id,
  )
  const theme = useMemo(
    () => THEMES.find((t) => t.id === themeId) ?? THEMES[0],
    [themeId],
  )
  const [starter, setStarter] = useState(
    () => initialStarter ?? pickStarter(theme),
  )

  function selectTheme(next: Theme) {
    setThemeId(next.id)
    setStarter(pickStarter(next))
  }

  function swapStarter() {
    setStarter(pickStarter(theme, starter))
  }

  return (
    <section className="screen panel-screen themes-screen">
      <header className="panel-header">
        <button type="button" className="btn btn-text" onClick={onBack}>
          ← Back
        </button>
        <h2>Pick a theme</h2>
        <p className="lede themes-lede">
          Each theme drops you into a sentence starter. Swap until you like the
          opener, then add players.
        </p>
      </header>

      <div className="theme-grid">
        {THEMES.map((t) => {
          const selected = t.id === themeId
          return (
            <button
              key={t.id}
              type="button"
              className={`theme-card ${selected ? 'is-selected' : ''}`}
              style={{ '--theme-accent': t.accent } as CSSProperties}
              aria-pressed={selected}
              onClick={() => selectTheme(t)}
            >
              <img src={t.image} alt="" className="theme-card-img" />
              <span className="theme-card-body">
                <span className="theme-card-name">{t.name}</span>
                <span className="theme-card-blurb">{t.blurb}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="starter-panel">
        <div className="starter-top">
          <span className="starter-label">Sentence starter</span>
          <button type="button" className="btn btn-text" onClick={swapStarter}>
            Swap
          </button>
        </div>
        <p className="starter-text" aria-live="polite">
          {starter}
          <span className="starter-ellipsis"> …</span>
        </p>
      </div>

      <button
        type="button"
        className="btn btn-primary"
        onClick={() => onContinue(themeId, starter)}
      >
        Continue
      </button>
    </section>
  )
}
