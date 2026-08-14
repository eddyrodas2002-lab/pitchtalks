type Props = {
  onBack: () => void
}

export function HowToPlay({ onBack }: Props) {
  return (
    <section className="screen panel-screen">
      <header className="panel-header">
        <button type="button" className="btn btn-text" onClick={onBack}>
          ← Back
        </button>
        <h2>How to Play</h2>
      </header>

      <div className="panel-body rules">
        <p className="lede">
          Build one sentence together — one word each turn. Stumble, and
          you&apos;re out.
        </p>

        <ol className="rule-list">
          <li>
            <span className="rule-num">1</span>
            <div>
              <h3>Theme + one word</h3>
              <p>
                Pick a theme, then add exactly one real word per turn. The mic
                listens automatically — or type if you prefer.
              </p>
            </div>
          </li>
          <li>
            <span className="rule-num">2</span>
            <div>
              <h3>Snake order</h3>
              <p>
                Play goes down the player list, then reverses back to the start.
              </p>
            </div>
          </li>
          <li>
            <span className="rule-num">3</span>
            <div>
              <h3>The clock tightens</h3>
              <p>
                After everyone still in has spoken once, the timer drops by 1
                second (down to 3s). Timeout = out.
              </p>
            </div>
          </li>
          <li>
            <span className="rule-num">4</span>
            <div>
              <h3>No junk, no repeats</h3>
              <p>
                Letters only, dictionary words only. Reuse any word already in
                the sentence and you&apos;re out — turn passes to the next
                player. Grammar fouls eliminate you too.
              </p>
            </div>
          </li>
          <li>
            <span className="rule-num">5</span>
            <div>
              <h3>Last voice wins</h3>
              <p>Keep going until one player remains.</p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}
