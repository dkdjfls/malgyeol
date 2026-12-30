// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { convert, find, retone } from '../worker/gemini'
import worker from '../worker/index'

const three = { drafts: ['가', '나', '다'] }
const reply = (text: string) =>
  Response.json({ steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text }] }] })
const post = (body: string) => new Request('http://x/api/convert', { method: 'POST', body })

describe('convert', () => {
  it('한 번의 호출로 문장 세 개를 받는다', async () => {
    const f = vi.fn(async (_url: string, _init: RequestInit) => reply(JSON.stringify(three)))
    expect(await convert({ text: '회의 못감' }, 'k', f)).toEqual(three.drafts)
    expect(f).toHaveBeenCalledTimes(1)
    const init = f.mock.calls[0][1]
    expect(new Headers(init.headers).get('x-goog-api-key')).toBe('k')
    expect(JSON.parse(init.body as string)).toMatchObject({ model: 'gemini-3.5-flash-lite', store: false })
  })

  it.each([
    [429, { error: { code: 'quota_exceeded', message: 'x' } }, 'quota'],
    [400, [{ error: { status: 'FAILED_PRECONDITION', message: 'User location is not supported for the API use.' } }], 'region'],
    [400, [{ error: { message: 'API key not valid.', details: [{ reason: 'API_KEY_INVALID' }] } }], 'key'],
    [401, { error: { code: 'authentication' } }, 'key'],
    [503, { error: { code: 'service_unavailable' } }, 'busy'],
    [404, { error: { message: 'no' } }, 'unknown'],
  ])('HTTP %i 오류를 구분한다', async (status, body, code) => {
    await expect(convert({ text: 'a' }, 'k', async () => Response.json(body, { status }))).rejects.toMatchObject({ code })
  })

  it.each(['문장입니다', '{"drafts":[" "]}', '{"drafts":"a"}', 'null'])(
    '잘못된 응답을 거른다: %s',
    async (text) => {
      await expect(convert({ text: 'a' }, 'k', async () => reply(text))).rejects.toMatchObject({ code: 'bad_response' })
    },
  )

  it('고른 문장을 두 가지 말투로 바꾸고, 하나라도 빠지면 거른다', async () => {
    const f = vi.fn(async (_url: string, _init: RequestInit) => reply('{"soft":"가","firm":"나"}'))
    expect(await retone({ text: '못 갑니다', recipient: '선배' }, 'k', f)).toEqual({ soft: '가', firm: '나' })
    expect(JSON.parse(f.mock.calls[0][1].body as string).input).toBe('받는 사람: 선배\n바꿀 문장: 못 갑니다')
    await expect(retone({ text: 'a' }, 'k', async () => reply('{"soft":"가"}'))).rejects.toMatchObject({ code: 'bad_response' })
  })

  it('고른 언어의 말투 규칙으로 요청하고, 없으면 한국어로 만든다', async () => {
    const f = vi.fn(async (_url: string, _init: RequestInit) => reply('{"drafts":["a"],"soft":"a","firm":"b"}'))
    await convert({ text: '못 가', language: '일본어' }, 'k', f)
    await retone({ text: '行けません', language: '일본어' }, 'k', f)
    await convert({ text: '못 가' }, 'k', f)
    const [draft, tone, korean] = f.mock.calls.map(([, init]) => JSON.parse(init.body as string).system_instruction)
    for (const asked of [draft, tone]) expect(asked).toContain('일본어로만')
    expect(tone).toContain('です・ます')
    expect(korean).toContain('반말')
    expect(korean).not.toContain('로만 써라')
  })

  it('다른 언어를 골랐는데 한국어로 답하면 한 번만 더 부탁하고, 또 틀리면 거른다', async () => {
    const korean = () => reply('{"drafts":["못 갑니다"]}')
    const once = vi.fn(async () => reply('{"drafts":["行けません"]}')).mockImplementationOnce(async () => korean())
    expect(await convert({ text: '못 가', language: '일본어' }, 'k', once)).toEqual(['行けません'])
    const always = vi.fn(async () => korean())
    await expect(convert({ text: '못 가', language: '일본어' }, 'k', always)).rejects.toMatchObject({ code: 'bad_response' })
    expect(always).toHaveBeenCalledTimes(2)
  })

  it('네트워크 실패는 busy로 알린다', async () => {
    await expect(convert({ text: 'a' }, 'k', async () => { throw new TypeError('x') })).rejects.toMatchObject({ code: 'busy' })
  })
})

describe('/api/convert', () => {
  const env = { GEMINI_API_KEY: 'k' }
  it.each([
    ['친구', '받는 사람: 친구\n상황: 거절\n하고 싶은 말: 못 가'],
    ['임금님', '상황: 거절\n하고 싶은 말: 못 가'],
  ])('고른 상대를 함께 보내고 목록에 없는 값은 버린다: %s', async (recipient, input) => {
    const f = vi.fn(async (_url: string, _init: RequestInit) => reply(JSON.stringify(three)))
    vi.stubGlobal('fetch', f)
    expect((await worker.fetch(post(JSON.stringify({ text: '못 가', recipient, situation: '거절' })), env)).status).toBe(200)
    expect(JSON.parse(f.mock.calls[0][1].body as string).input).toBe(input)
    vi.unstubAllGlobals()
  })
  it.each([
    ['{"text":"  "}', 'empty'],
    ['깨진 본문', 'empty'],
    ['null', 'empty'],
    [JSON.stringify({ text: '가'.repeat(301) }), 'too_long'],
  ])('잘못된 입력을 거절한다', async (body, error) => {
    const res = await worker.fetch(post(body), env)
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error })
  })
  it('키가 없으면 알려 준다', async () => {
    const res = await worker.fetch(post('{"text":"a"}'), {})
    expect(await res.json()).toEqual({ error: 'key' })
  })
  it('다른 주소와 메서드는 처리하지 않는다', async () => {
    expect((await worker.fetch(new Request('http://x/api/nope'), env)).status).toBe(404)
    expect((await worker.fetch(new Request('http://x/api/convert'), env)).status).toBe(405)
  })
})

describe('/api/find', () => {
  const call = (body: unknown) => worker.fetch(new Request('http://x/api/find', { method: 'POST', body: JSON.stringify(body) }), { GEMINI_API_KEY: 'k' })

  it('대화와 아니라고 한 말을 함께 보내고, 아니라고 한 후보는 걸러 낸다', async () => {
    const f = vi.fn(async (_url: string, _init: RequestInit) =>
      reply(JSON.stringify({ stage: 'suggest', message: '음', candidates: [{ word: '선입 견', meaning: 'a' }, { word: '편견', meaning: 'b' }, { word: '' }], question: '', options: [] })))
    const turns = [{ role: 'user' as const, text: '판단' }, { role: 'ai' as const, text: '선입견?' }, { role: 'user' as const, text: '아니' }]
    expect(await find({ turns, rejected: ['선입견'] }, 'k', f)).toEqual({ message: '음', candidates: [{ word: '편견', meaning: 'b' }], question: '', options: [] })
    const sent = JSON.parse(f.mock.calls[0][1].body as string)
    expect(sent.input).toBe('사용자: 판단\n도우미: 선입견?\n사용자: 아니\n사용자가 다른 의미라고 한 말: 선입견')
    expect(sent.system_instruction).toContain('탐색 방향을 변경한다')
  })
  it('질문도 후보도 없으면 거른다', async () => {
    await expect(find({ turns: [{ role: 'user', text: 'a' }], rejected: [] }, 'k', async () => reply('{"message":"음"}'))).rejects.toMatchObject({ code: 'bad_response' })
  })
  it('긴 대화는 처음 설명과 최근 대화만 보내고, 잘못된 입력은 거절한다', async () => {
    const f = vi.fn(async (_url: string, _init: RequestInit) => reply('{"question":"?"}'))
    vi.stubGlobal('fetch', f)
    await call({ turns: Array.from({ length: 31 }, (_, i) => ({ role: i % 2 ? 'ai' : 'user', text: `t${i}` })) })
    const lines = JSON.parse(f.mock.calls[0][1].body as string).input.split('\n')
    expect([lines.length, lines[0], lines.at(-1)]).toEqual([14, '사용자: t0', '사용자: t30'])
    for (const [turns, error] of [[[], 'empty'], ['x', 'empty'], [[null], 'empty'], [[{ role: 'user', text: '가'.repeat(301) }], 'too_long']])
      expect(await (await call({ turns })).json()).toEqual({ error })
    vi.unstubAllGlobals()
  })
})

it('한 사람이 너무 자주 보내면 AI를 부르지 않고 막는다', async () => {
  const f = vi.fn()
  vi.stubGlobal('fetch', f)
  const limit = vi.fn(async () => ({ success: false }))
  const request = new Request('http://x/api/convert', { method: 'POST', body: '{"text":"a"}', headers: { 'CF-Connecting-IP': '1.2.3.4' } })
  const response = await worker.fetch(request, { GEMINI_API_KEY: 'k', LIMITER: { limit } })
  expect([response.status, await response.json()]).toEqual([429, { error: 'too_fast' }])
  expect(limit).toHaveBeenCalledWith({ key: '1.2.3.4' })
  expect(f).not.toHaveBeenCalled()
  vi.unstubAllGlobals()
})
