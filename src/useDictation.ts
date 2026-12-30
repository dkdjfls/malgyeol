import { useEffect, useRef, useState } from 'react'
import type { MicError } from './i18n'

/** 브라우저 받아쓰기 기능 중 여기서 쓰는 부분 */
interface Recognizer {
  lang: string
  interimResults: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  abort(): void
}
type RecognizerClass = new () => Recognizer

const recognizerClass = () => {
  const w = window as { SpeechRecognition?: RecognizerClass; webkitSpeechRecognition?: RecognizerClass }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

const CODES: Record<string, MicError> = { 'not-allowed': 'denied', 'audio-capture': 'missing', 'no-speech': 'silent' }

/** 말을 글자로 받아쓴다. 브라우저 기능이라 Gemini 한도를 쓰지 않는다. */
export function useDictation() {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<MicError>()
  const current = useRef<Recognizer | null>(null)

  /** 멈춘 뒤 늦게 온 결과가 입력창을 다시 채우지 않도록 연결을 먼저 끊는다. */
  const stop = () => {
    const r = current.current
    if (!r) return
    current.current = null
    r.onresult = r.onerror = r.onend = null
    r.abort()
    setListening(false)
  }

  /** 지금까지 들은 말 전체를 들을 때마다 넘긴다. */
  const start = (lang: string, onText: (spoken: string) => void) => {
    const Recognition = recognizerClass()
    if (!Recognition) return
    stop()
    setError(undefined)
    const r = new Recognition()
    r.lang = lang
    r.interimResults = true
    r.onresult = (e) => onText(Array.from(e.results, (result) => result[0].transcript).join('').trim())
    r.onerror = (e) => {
      if (e.error !== 'aborted') setError(CODES[e.error] ?? 'failed')
    }
    r.onend = () => {
      current.current = null
      setListening(false)
    }
    current.current = r
    setListening(true)
    try {
      r.start()
    } catch {
      stop()
      setError('failed')
    }
  }

  useEffect(() => stop, [])

  return { supported: !!recognizerClass(), listening, error, start, stop }
}
