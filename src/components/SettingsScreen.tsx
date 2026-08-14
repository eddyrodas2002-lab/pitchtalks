import type { Settings } from '../types'

type Props = {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  onReset: () => void
  onBack: () => void
}

export function SettingsScreen({
  settings,
  onChange,
  onReset,
  onBack,
}: Props) {
  return (
    <section className="screen panel-screen">
      <header className="panel-header">
        <button type="button" className="btn btn-text" onClick={onBack}>
          ← Back
        </button>
        <h2>Settings</h2>
      </header>

      <div className="panel-body settings-body">
        <label className="setting-row">
          <div>
            <span className="setting-label">Seconds per turn</span>
            <span className="setting-hint">
              How long each player has to say a word
            </span>
          </div>
          <div className="setting-control">
            <input
              type="range"
              min={5}
              max={60}
              step={1}
              value={settings.turnSeconds}
              onChange={(e) =>
                onChange({ turnSeconds: Number(e.target.value) })
              }
            />
            <output className="setting-value">{settings.turnSeconds}s</output>
          </div>
        </label>

        <label className="setting-row setting-toggle">
          <div>
            <span className="setting-label">Sound</span>
            <span className="setting-hint">Ticks, outs, and win cues</span>
          </div>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => onChange({ soundEnabled: e.target.checked })}
          />
        </label>

        <label className="setting-row setting-toggle">
          <div>
            <span className="setting-label">Background music</span>
            <span className="setting-hint">Soft music while you play</span>
          </div>
          <input
            type="checkbox"
            checked={settings.musicEnabled}
            onChange={(e) => onChange({ musicEnabled: e.target.checked })}
          />
        </label>

        <label className="setting-row">
          <div>
            <span className="setting-label">Music volume</span>
          </div>
          <div className="setting-control">
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.musicVolume}
              disabled={!settings.musicEnabled}
              onChange={(e) =>
                onChange({ musicVolume: Number(e.target.value) })
              }
            />
            <output className="setting-value">{settings.musicVolume}</output>
          </div>
        </label>

        <button type="button" className="btn btn-ghost" onClick={onReset}>
          Reset to defaults
        </button>
      </div>
    </section>
  )
}
