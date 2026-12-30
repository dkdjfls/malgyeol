import { LANGUAGES, MAX_AI_TURN, MAX_INPUT, RECIPIENTS, SITUATIONS, type ErrorCode, type FindInput, type Language } from '../shared/types'
import { convert, ConvertError, find, retone } from './gemini'

interface Env {
  GEMINI_API_KEY?: string
  LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> }
}
type Body = Record<string, unknown> | null

const STATUS: Partial<Record<ErrorCode, number>> = { empty: 400, too_long: 400, quota: 429, too_fast: 429, key: 500 }
const fail = (error: ErrorCode) => Response.json({ error }, { status: STATUS[error] ?? 502 })
/** 찾기 대화가 길어지면 처음 설명과 최근 대화만 보낸다. */
const RECENT_TURNS = 14

const readLanguage = (body: Body) => (Object.keys(LANGUAGES) as Language[]).find((l) => l === body?.language)

function readText(value: unknown): string {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) throw new ConvertError('empty')
  if (text.length > MAX_INPUT) throw new ConvertError('too_long')
  return text
}

const readSentence = (body: Body) => ({
  text: readText(body?.text),
  recipient: RECIPIENTS.find((r) => r === body?.recipient),
  situation: SITUATIONS.find((s) => s === body?.situation),
  language: readLanguage(body),
})

function readTurns(body: Body): FindInput {
  const list = Array.isArray(body?.turns) ? body.turns : []
  const turns = list
    .filter((t) => typeof t?.text === 'string' && t.text.trim())
    .map((t) => (t.role === 'ai' ? { role: 'ai' as const, text: t.text.slice(0, MAX_AI_TURN) } : { role: 'user' as const, text: readText(t.text) }))
  if (turns.at(-1)?.role !== 'user') throw new ConvertError('empty')
  const rejected = (Array.isArray(body?.rejected) ? body.rejected : [])
    .filter((w): w is string => typeof w === 'string' && w.length <= MAX_INPUT)
    .slice(-30)
  return {
    turns: turns.length > RECENT_TURNS ? [turns[0], ...turns.slice(1 - RECENT_TURNS)] : turns,
    rejected,
    language: readLanguage(body),
  }
}

const ROUTES = new Map<string, (body: Body, key: string) => Promise<unknown>>([
  ['/api/convert', (body, key) => convert(readSentence(body), key)],
  ['/api/tone', (body, key) => retone(readSentence(body), key)],
  ['/api/find', (body, key) => find(readTurns(body), key)],
])

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const run = ROUTES.get(new URL(request.url).pathname)
    if (!run) return new Response('Not found', { status: 404 })
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })

    const ip = request.headers.get('CF-Connecting-IP') ?? 'local'
    if (env.LIMITER && !(await env.LIMITER.limit({ key: ip })).success) return fail('too_fast')

    const body = (await request.json().catch(() => null)) as Body
    try {
      // 키가 없을 때도 잘못 쓴 입력부터 알려 준다.
      return Response.json(await run(body, env.GEMINI_API_KEY ?? ''))
    } catch (e) {
      return fail(e instanceof ConvertError ? e.code : 'unknown')
    }
  },
}
