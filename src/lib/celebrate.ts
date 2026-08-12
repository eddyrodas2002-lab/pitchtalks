import confetti from 'canvas-confetti'

const COLORS = ['#ff6b4a', '#f4d35e', '#fff7f0', '#14213d', '#ff8a65', '#ffe8dc']

function burst(opts: confetti.Options) {
  return confetti({
    particleCount: 80,
    spread: 70,
    startVelocity: 45,
    colors: COLORS,
    disableForReducedMotion: true,
    ...opts,
  })
}

/** Confetti / firework bursts for the winner screen */
export function celebrateWin() {
  const end = Date.now() + 1800

  burst({
    particleCount: 120,
    spread: 100,
    origin: { x: 0.5, y: 0.55 },
  })

  const interval = window.setInterval(() => {
    if (Date.now() > end) {
      window.clearInterval(interval)
      return
    }

    burst({
      particleCount: 45,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.7 },
    })
    burst({
      particleCount: 45,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.7 },
    })
  }, 280)
}
