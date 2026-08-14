let audioCtx: AudioContext | null = null

export function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

function ctx() {
  return getAudioContext()
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.08,
) {
  const ac = ctx()
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.value = gain
  osc.connect(g)
  g.connect(ac.destination)
  const now = ac.currentTime
  g.gain.setValueAtTime(gain, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + duration)
  osc.start(now)
  osc.stop(now + duration)
}

export function playTick() {
  tone(880, 0.05, 'square', 0.04)
}

export function playOut() {
  tone(180, 0.25, 'sawtooth', 0.1)
  setTimeout(() => tone(120, 0.3, 'sawtooth', 0.08), 120)
}

export function playWin() {
  tone(523, 0.12, 'sine', 0.09)
  setTimeout(() => tone(659, 0.12, 'sine', 0.09), 100)
  setTimeout(() => tone(784, 0.2, 'sine', 0.1), 200)
}

export function playSubmit() {
  tone(520, 0.06, 'triangle', 0.06)
}
