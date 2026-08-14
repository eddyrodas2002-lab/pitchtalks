import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv, type Plugin } from 'vite'

const MAX_BYTES = 6 * 1024 * 1024

function whisperConfig() {
  const env = {
    ...loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), ''),
    ...process.env,
  }
  const apiKey = env.OPENAI_API_KEY?.trim() ?? ''
  const baseUrl = (env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(
    /\/$/,
    '',
  )
  const model = env.OPENAI_WHISPER_MODEL || 'whisper-1'
  return { apiKey, baseUrl, model }
}

function filenameForType(type: string) {
  if (type.includes('mp4') || type.includes('m4a')) return 'audio.m4a'
  if (type.includes('ogg')) return 'audio.ogg'
  if (type.includes('mpeg') || type.includes('mp3')) return 'audio.mp3'
  if (type.includes('wav')) return 'audio.wav'
  return 'audio.webm'
}

async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buf.length
    if (total > MAX_BYTES) throw new Error('too-large')
    chunks.push(buf)
  }
  return Buffer.concat(chunks)
}

async function handleTranscribe(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json')

  if (req.method !== 'POST') {
    res.statusCode = 405
    res.end(JSON.stringify({ error: 'method' }))
    return
  }

  const { apiKey, baseUrl, model } = whisperConfig()
  if (!apiKey) {
    res.statusCode = 503
    res.end(JSON.stringify({ error: 'not-configured' }))
    return
  }

  try {
    const body = await readBody(req)
    if (body.length < 256) {
      res.statusCode = 400
      res.end(JSON.stringify({ error: 'no-speech' }))
      return
    }

    const type = req.headers['content-type'] || 'audio/webm'
    const form = new FormData()
    form.append(
      'file',
      new Blob([new Uint8Array(body)], { type }),
      filenameForType(type),
    )
    form.append('model', model)
    form.append('language', 'en')
    form.append('response_format', 'json')

    const upstream = await fetch(`${baseUrl}/audio/transcriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    })
    const json = (await upstream.json()) as { text?: string; error?: { message?: string } }
    if (!upstream.ok) {
      console.error('Whisper API error', upstream.status, json)
      res.statusCode = 502
      res.end(JSON.stringify({ error: 'upstream' }))
      return
    }

    res.statusCode = 200
    res.end(JSON.stringify({ text: json.text ?? '' }))
  } catch (err) {
    const message = err instanceof Error ? err.message : ''
    if (message === 'too-large') {
      res.statusCode = 413
      res.end(JSON.stringify({ error: 'too-large' }))
      return
    }
    console.error('Transcribe failed', err)
    res.statusCode = 500
    res.end(JSON.stringify({ error: 'error' }))
  }
}

export function transcribePlugin(): Plugin {
  const mount = (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const url = req.url?.split('?')[0] ?? ''
    if (url !== '/api/transcribe') return next()
    void handleTranscribe(req, res)
  }

  return {
    name: 'transcribe-api',
    configureServer(server) {
      server.middlewares.use(mount)
    },
    configurePreviewServer(server) {
      server.middlewares.use(mount)
    },
  }
}
