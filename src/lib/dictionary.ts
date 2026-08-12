import { isLettersOnly, normalizeWord } from './game'

/** Common words & contractions — always allowed even if a list build misses them */
const EXTRA = [
  'a',
  'an',
  'and',
  'the',
  'to',
  'of',
  'in',
  'on',
  'for',
  'is',
  'it',
  'as',
  'at',
  'be',
  'by',
  'or',
  'if',
  'so',
  'but',
  'not',
  'with',
  'from',
  'this',
  'that',
  'was',
  'are',
  'were',
  'have',
  'has',
  'had',
  'will',
  'can',
  'i',
  'you',
  'he',
  'she',
  'we',
  'they',
  'my',
  'your',
  "don't",
  "doesn't",
  "didn't",
  "can't",
  "won't",
  "wouldn't",
  "couldn't",
  "shouldn't",
  "isn't",
  "aren't",
  "wasn't",
  "weren't",
  "hasn't",
  "haven't",
  "hadn't",
  "i'm",
  "i've",
  "i'd",
  "i'll",
  "you're",
  "you've",
  "you'd",
  "you'll",
  "he's",
  "she's",
  "it's",
  "we're",
  "we've",
  "we'd",
  "we'll",
  "they're",
  "they've",
  "they'd",
  "they'll",
  "that's",
  "what's",
  "who's",
  "where's",
  "there's",
  "here's",
  "let's",
  "o'clock",
]

let wordSet: Set<string> | null = null
let loading: Promise<Set<string>> | null = null

function buildSet(words: string[]): Set<string> {
  const set = new Set<string>()
  for (const w of words) {
    const n = normalizeWord(w)
    if (n) set.add(n)
  }
  for (const extra of EXTRA) {
    const n = normalizeWord(extra)
    if (!n) continue
    set.add(n)
    set.add(n.replace(/'/g, ''))
  }
  return set
}

/** Prefetch ~275k English words (lazy, so home screen stays light). */
export function loadDictionary(): Promise<Set<string>> {
  if (wordSet) return Promise.resolve(wordSet)
  if (!loading) {
    loading = import('an-array-of-english-words').then((mod) => {
      const words = (mod.default ?? mod) as string[]
      wordSet = buildSet(words)
      return wordSet
    })
  }
  return loading
}

export function isDictionaryReady() {
  return wordSet !== null
}

export type WordCheck = 'ok' | 'empty' | 'chars' | 'dict'

export function checkWord(raw: string): WordCheck {
  const trimmed = raw.trim()
  if (!trimmed) return 'empty'
  if (!isLettersOnly(trimmed)) return 'chars'
  if (!wordSet) return 'dict'
  const word = normalizeWord(trimmed)
  if (!word) return 'chars'
  if (wordSet.has(word) || wordSet.has(word.replace(/'/g, ''))) return 'ok'
  return 'dict'
}

export function isDictionaryWord(raw: string): boolean {
  return checkWord(raw) === 'ok'
}
