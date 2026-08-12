type Props = {
  onPlay: () => void
  onHowTo: () => void
  onSettings: () => void
}

export function Home({ onPlay, onHowTo, onSettings }: Props) {
  return (
    <section className="screen home">
      <div className="home-glow" aria-hidden />
      <div className="home-stage">
        <p className="home-kicker">One word. One chance.</p>
        <h1 className="brand">
          Pitch
          <span>Talks</span>
        </h1>
        <p className="home-tagline">
          Build a sentence together — stumble, and you&apos;re out.
        </p>
        <div className="home-actions">
          <button type="button" className="btn btn-primary" onClick={onPlay}>
            Play
          </button>
          <button type="button" className="btn btn-ghost" onClick={onHowTo}>
            How to Play
          </button>
          <button type="button" className="btn btn-text" onClick={onSettings}>
            Settings
          </button>
        </div>
      </div>
    </section>
  )
}
