import { useEffect } from 'react'
import { getAudioContext } from './sound'

const BPM = 86
const BEAT = 60 / BPM
const BAR = BEAT * 4
const MAX_GAIN = 0.32
const DUCK_RATIO = 0.28

let userVolume = 0.7

/** Original Cmaj7 / Am7 / Fmaj7 / G7 voicings — written for this game. */
const CHORDS = [
  [261.63, 329.63, 392.0, 493.88],
  [220.0, 261.63, 329.63, 415.3],
  [174.61, 220.0, 261.63, 349.23],
  [196.0, 246.94, 293.66, 392.0],
]

const BASS = [130.81, 110.0, 87.31, 98.0]
const MELODY = [261.63, 329.63, 392.0, 440.0, 523.25, 392.0, 349.23, 329.63]

let master: GainNode | null = null
let filter: BiquadFilterNode | null = null
let running = false
let barIndex = 0
let nextBar = 0
let timer: ReturnType<typeof setInterval> | null = null
let ducking = false

function targetGain() {
  const peak = MAX_GAIN * userVolume
  return ducking ? peak * DUCK_RATIO : peak
}

function applyGain() {
  if (!master) return
  const ac = getAudioContext()
  master.gain.cancelScheduledValues(ac.currentTime)
  if (!running) {
    master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.08)
    return
  }
  const next = Math.max(0.0001, targetGain())
  master.gain.setTargetAtTime(next, ac.currentTime, 0.08)
}

function chain() {
  const ac = getAudioContext()
  if (!master || !filter) {
    master = ac.createGain()
    master.gain.value = 0.0001
    filter = ac.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 2200
    filter.Q.value = 0.55
    filter.connect(master)
    master.connect(ac.destination)
  }
  return { ac, master, filter }
}

function envGain(
  ac: AudioContext,
  dest: AudioNode,
  start: number,
  dur: number,
  peak: number,
) {
  const g = ac.createGain()
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(peak, start + 0.04)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  g.connect(dest)
  return g
}

function playOsc(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType,
  peak: number,
) {
  const osc = ac.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  osc.connect(envGain(ac, dest, start, dur, peak))
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

function scheduleBar(start: number, index: number) {
  const { ac, filter: dest } = chain()
  const chord = CHORDS[index % CHORDS.length]
  const root = BASS[index % BASS.length]

  for (const freq of chord) {
    playOsc(ac, dest, freq, start, BAR * 0.95, 'sine', 0.07)
    playOsc(ac, dest, freq * 2, start + BEAT * 0.02, BAR * 0.9, 'triangle', 0.02)
  }

  playOsc(ac, dest, root, start, BEAT * 1.6, 'sine', 0.12)
  playOsc(ac, dest, root, start + BEAT * 2, BEAT * 1.5, 'sine', 0.09)

  const notes = 4
  for (let i = 0; i < notes; i++) {
    const t = start + BEAT * (i + 0.5)
    const freq = MELODY[(index * 3 + i * 2) % MELODY.length]
    playOsc(ac, dest, freq, t, BEAT * 0.7, 'triangle', 0.055)
  }
}

function pump() {
  if (!running) return
  const ac = getAudioContext()
  while (nextBar < ac.currentTime + 1.25) {
    scheduleBar(nextBar, barIndex)
    barIndex += 1
    nextBar += BAR
  }
}

export function startMusic() {
  chain()
  if (!running) {
    running = true
    barIndex = 0
    nextBar = getAudioContext().currentTime + 0.08
    pump()
    if (!timer) timer = setInterval(pump, 200)
  }
  applyGain()
}

export function stopMusic() {
  running = false
  if (timer) {
    clearInterval(timer)
    timer = null
  }
  applyGain()
}

export function setMusicDuck(duck: boolean) {
  ducking = duck
  applyGain()
}

export function setMusicVolume(percent: number) {
  userVolume = Math.min(1, Math.max(0, percent / 100))
  applyGain()
}

/** Keep a looping original bed in sync with settings. Starts on first tap (browser rule). */
export function useBackgroundMusic(enabled: boolean, volume: number) {
  useEffect(() => {
    setMusicVolume(volume)
  }, [volume])

  useEffect(() => {
    const tryStart = () => {
      if (enabled) startMusic()
    }

    if (enabled) {
      tryStart()
      window.addEventListener('pointerdown', tryStart, { once: true })
      window.addEventListener('keydown', tryStart, { once: true })
    } else {
      stopMusic()
    }

    return () => {
      window.removeEventListener('pointerdown', tryStart)
      window.removeEventListener('keydown', tryStart)
    }
  }, [enabled])

  useEffect(() => {
    return () => stopMusic()
  }, [])
}
