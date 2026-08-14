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

/** Browser can open the mic (Chrome, Firefox, Safari, etc.). */
export function isMicSupported() {
  return (
    typeof window !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia
  )
}

/** Fast built-in speech recognition (Chrome / Edge; Safari varies). */
export function isNativeSpeechSupported() {
  if (typeof window === 'undefined' || getCtor() === null) return false
  return !/\b(Firefox|FxiOS)\b/i.test(navigator.userAgent)
}

export function isSpeechSupported() {
  return isMicSupported()
}

const FILLER =
  /^(thanks?( you)?( for watching)?|thank you\.?|bye\.?|blank audio)[.!]*$/i

/** Pull the first spoken token from a transcript. */
export function firstSpokenWord(transcript: string) {
  const cleaned = transcript.trim().toLowerCase()
  if (!cleaned || FILLER.test(cleaned)) return ''
  return cleaned.match(/[a-z]+(?:'[a-z]+)?/)?.[0] ?? ''
}

export type ListenResult =
  | { ok: true; word: string }
  | { ok: false; error: string }

export type ListenProgress = 'permission' | 'listening' | 'transcribing'

export type ListenSession = {
  stop: () => void
  abort: () => void
  done: Promise<ListenResult>
}

export async function ensureMicPermission(): Promise<
  { ok: true } | { ok: false; error: 'not-allowed' | 'unavailable' }
> {
  if (!isMicSupported()) return { ok: false, error: 'unavailable' }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    for (const track of stream.getTracks()) track.stop()
    return { ok: true }
  } catch (err) {
    const name = err instanceof DOMException ? err.name : ''
    if (
      name === 'NotAllowedError' ||
      name === 'PermissionDeniedError' ||
      name === 'SecurityError'
    ) {
      return { ok: false, error: 'not-allowed' }
    }
    return { ok: false, error: 'unavailable' }
  }
}

/**
 * Listen once for a single word.
 * Chrome / Edge / Safari: built-in Web Speech API.
 * Firefox and fallback: record a short clip and POST /api/transcribe.
 */
export function listenForWord(options?: {
  onProgress?: (phase: ListenProgress) => void
}): ListenSession {
  const onProgress = options?.onProgress
  let cancelled = false
  let stopFn = () => {}
  let abortFn = () => {
    cancelled = true
  }

  const done = (async (): Promise<ListenResult> => {
    onProgress?.('permission')
    const perm = await ensureMicPermission()
    if (cancelled) return { ok: false, error: 'aborted' }
    if (!perm.ok) return { ok: false, error: perm.error }

    if (isNativeSpeechSupported()) {
      const session = listenWithNativeSpeech()
      stopFn = session.stop
      abortFn = session.stop
      if (cancelled) {
        session.stop()
        return { ok: false, error: 'aborted' }
      }
      onProgress?.('listening')
      const result = await session.done
      if (cancelled) return { ok: false, error: 'aborted' }
      if (
        result.ok ||
        result.error === 'aborted' ||
        result.error === 'not-allowed' ||
        result.error === 'no-speech' ||
        result.error === 'empty'
      ) {
        return result
      }
    }

    const session = listenWithCloud({
      onProgress,
      isCancelled: () => cancelled,
    })
    stopFn = session.stop
    abortFn = session.abort
    if (cancelled) {
      session.abort()
      return { ok: false, error: 'aborted' }
    }
    return session.done
  })()

  return {
    stop: () => {
      stopFn()
    },
    abort: () => {
      cancelled = true
      abortFn()
    },
    done,
  }
}

function listenWithNativeSpeech(): {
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

const RECORD_MS = 3000

function pickRecorderMime(): string | undefined {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ]
  if (typeof MediaRecorder === 'undefined') return undefined
  return candidates.find((t) => MediaRecorder.isTypeSupported(t))
}

function listenWithCloud(options: {
  onProgress?: (phase: ListenProgress) => void
  isCancelled: () => boolean
}): ListenSession {
  let mediaRecorder: MediaRecorder | null = null
  let stream: MediaStream | null = null
  let timer: ReturnType<typeof setTimeout> | null = null
  let settled = false
  let resolve!: (value: ListenResult) => void
  const done = new Promise<ListenResult>((r) => {
    resolve = r
  })

  const cleanupStream = () => {
    if (stream) {
      for (const track of stream.getTracks()) track.stop()
      stream = null
    }
  }

  const cleanup = () => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try {
        mediaRecorder.stop()
      } catch {
        /* ignore */
      }
    }
    mediaRecorder = null
    cleanupStream()
  }

  const finish = (value: ListenResult) => {
    if (settled) return
    settled = true
    cleanup()
    resolve(value)
  }

  void (async () => {
    try {
      if (options.isCancelled()) {
        finish({ ok: false, error: 'aborted' })
        return
      }

      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      })
      if (options.isCancelled() || settled) {
        finish({ ok: false, error: 'aborted' })
        return
      }

      const mimeType = pickRecorderMime()
      const chunks: BlobPart[] = []
      mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }

      const recordingDone = new Promise<Blob>((res, rej) => {
        mediaRecorder!.onstop = () => {
          const type = mediaRecorder?.mimeType || mimeType || 'audio/webm'
          cleanupStream()
          res(new Blob(chunks, { type }))
        }
        mediaRecorder!.onerror = () => rej(new Error('recorder'))
      })

      options.onProgress?.('listening')
      mediaRecorder.start(200)
      timer = setTimeout(() => {
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          try {
            mediaRecorder.stop()
          } catch {
            /* ignore */
          }
        }
      }, RECORD_MS)

      const blob = await recordingDone
      mediaRecorder = null
      if (timer) {
        clearTimeout(timer)
        timer = null
      }

      if (settled) return
      if (options.isCancelled()) {
        finish({ ok: false, error: 'aborted' })
        return
      }
      if (blob.size < 256) {
        finish({ ok: false, error: 'no-speech' })
        return
      }

      options.onProgress?.('transcribing')
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': blob.type || 'audio/webm' },
        body: blob,
      })
      if (settled || options.isCancelled()) {
        finish({ ok: false, error: 'aborted' })
        return
      }

      const payload = (await response.json()) as {
        text?: string
        error?: string
      }
      if (response.status === 503 || payload.error === 'not-configured') {
        finish({ ok: false, error: 'not-configured' })
        return
      }
      if (!response.ok) {
        finish({
          ok: false,
          error: payload.error === 'no-speech' ? 'no-speech' : 'error',
        })
        return
      }

      const word = firstSpokenWord(payload.text ?? '')
      if (word) finish({ ok: true, word })
      else finish({ ok: false, error: 'empty' })
    } catch {
      finish({ ok: false, error: 'error' })
    }
  })()

  return {
    stop: () => {
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        if (timer) {
          clearTimeout(timer)
          timer = null
        }
        try {
          mediaRecorder.stop()
        } catch {
          finish({ ok: false, error: 'aborted' })
        }
      }
    },
    abort: () => finish({ ok: false, error: 'aborted' }),
    done,
  }
}
