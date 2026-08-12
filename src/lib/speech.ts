type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}

type SpeechRecognitionEventLike = {
  resultIndex: number
  results: ArrayLike<{
    isFinal: boolean
    0: { transcript: string }
  }>
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getCtor(): SpeechRecognitionCtor | null {
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function isSpeechSupported() {
  return typeof window !== 'undefined' && getCtor() !== null
}

/** Pull the first spoken token from a transcript. */
export function firstSpokenWord(transcript: string) {
  const match = transcript
    .trim()
    .toLowerCase()
    .match(/[a-z]+(?:'[a-z]+)?/i)
  return match?.[0] ?? ''
}

export type ListenResult =
  | { ok: true; word: string }
  | { ok: false; error: string }

/**
 * Listen once for a single word via the device mic (Web Speech API).
 * Works best in Chrome / Edge; Safari support varies.
 */
export function listenForWord(): {
  stop: () => void
  done: Promise<ListenResult>
} {
  const Ctor = getCtor()
  if (!Ctor) {
    return {
      stop: () => {},
      done: Promise.resolve({ ok: false, error: 'unsupported' }),
    }
  }

  const recognition = new Ctor()
  recognition.lang = 'en-US'
  recognition.continuous = false
  recognition.interimResults = false
  recognition.maxAlternatives = 1

  let settled = false
  let resolve!: (value: ListenResult) => void
  const done = new Promise<ListenResult>((r) => {
    resolve = r
  })

  const finish = (value: ListenResult) => {
    if (settled) return
    settled = true
    try {
      recognition.abort()
    } catch {
      /* already stopped */
    }
    resolve(value)
  }

  recognition.onresult = (event) => {
    const result = event.results[event.resultIndex]
    const transcript = result?.[0]?.transcript ?? ''
    const word = firstSpokenWord(transcript)
    if (word) finish({ ok: true, word })
    else finish({ ok: false, error: 'empty' })
  }

  recognition.onerror = (event) => {
    if (event.error === 'aborted') {
      finish({ ok: false, error: 'aborted' })
      return
    }
    if (event.error === 'no-speech') {
      finish({ ok: false, error: 'no-speech' })
      return
    }
    if (event.error === 'not-allowed') {
      finish({ ok: false, error: 'not-allowed' })
      return
    }
    finish({ ok: false, error: event.error || 'error' })
  }

  recognition.onend = () => {
    finish({ ok: false, error: 'ended' })
  }

  try {
    recognition.start()
  } catch {
    finish({ ok: false, error: 'busy' })
  }

  return {
    stop: () => finish({ ok: false, error: 'aborted' }),
    done,
  }
}
