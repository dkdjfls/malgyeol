import 'fake-indexeddb/auto'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../src/App'
import * as storage from '../src/storage'

const nine = ['문장 1', '문장 2', '문장 3']
const toned = { soft: '부드러운 문장', firm: '단호한 문장' }
const made = nine
const DAY = 86_400_000
const mockFetch = (body: unknown = made, status = 200) => {
  const f = vi.fn(async () => Response.json(body, { status }))
  vi.stubGlobal('fetch', f)
  return f
}
const box = () => screen.getByRole('textbox') as HTMLTextAreaElement
const card = () => screen.getByTestId('sentence').textContent
const click = async (name: string | RegExp) => userEvent.click(await screen.findByRole('button', { name }))
const send = (text: string) => userEvent.type(box(), `${text}{Enter}`)
const open = async (name: string | RegExp) => {
  await click('메뉴')
  await userEvent.click(within(screen.getByRole('navigation')).getByRole('button', { name }))
}
const arrives = () => screen.findByRole('button', { name: '문장 1' })
const slide = (value: string) => fireEvent.change(screen.getByRole('slider'), { target: { value } })

beforeEach(async () => {
  vi.stubGlobal('scrollTo', () => {})
  await storage.clearEntries()
  localStorage.clear()
  localStorage.setItem('language', 'ko')
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

it('문장을 고르고, 말투를 처음 바꿀 때만 한 번 더 호출한다', async () => {
  const f = vi.fn(async (url: string, _init: RequestInit) => Response.json(url === '/api/tone' ? toned : made))
  vi.stubGlobal('fetch', f)
  render(<App />)
  await click('선배')
  await send('회의 못감')
  await arrives()
  expect(screen.queryByRole('slider')).toBeNull()
  await click('문장 2')
  expect(card()).toBe('문장 2')
  expect(f).toHaveBeenCalledTimes(1)
  slide('2')
  await waitFor(() => expect(card()).toBe('단호한 문장'))
  expect(JSON.parse(f.mock.calls[1][1].body as string)).toEqual({ text: '문장 2', recipient: '선배' })
  slide('0')
  await waitFor(() => expect(card()).toBe('부드러운 문장'))
  slide('1')
  await waitFor(() => expect(card()).toBe('문장 2'))
  expect(f).toHaveBeenCalledTimes(2)
  await click('다른 문장으로 보기')
  await click('문장 3')
  expect(card()).toBe('문장 3')
  expect(f).toHaveBeenCalledTimes(2)
})

it('말투를 못 바꾸면 이유를 알리고 고른 문장은 그대로 둔다', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) =>
    url === '/api/tone' ? Response.json({ error: 'busy' }, { status: 502 }) : Response.json(made)))
  render(<App />)
  await send('회의')
  await click('문장 1')
  slide('0')
  expect((await screen.findByRole('alert')).textContent).toContain('잠시 뒤')
  expect(card()).toBe('문장 1')
  expect((screen.getByRole('slider') as HTMLInputElement).value).toBe('1')
})

it('원래 문장과 바꾼 문장이 함께 보이고 입력창은 비워진다', async () => {
  mockFetch()
  render(<App />)
  await send('회의 못감')
  await arrives()
  expect(screen.getByText('회의 못감')).toBeTruthy()
  expect(box().value).toBe('')
})

it('고른 상대와 상황을 한 번에 보내고, 보낸 뒤에는 태그를 비운다', async () => {
  const f = mockFetch()
  render(<App />)
  await userEvent.type(box(), '못 가')
  await click('직장')
  await click('친구')
  await click('거절하고 싶을 때')
  expect(document.activeElement).toBe(box())
  await userEvent.keyboard('{Enter}')
  await arrives()
  const [, init] = f.mock.calls[0] as unknown as [string, RequestInit]
  expect(JSON.parse(init.body as string)).toEqual({ text: '못 가', recipient: '친구', situation: '거절' })
  expect((await storage.listEntries())[0]).toMatchObject({ input: '못 가', recipient: '친구', situation: '거절' })
  expect(screen.getByRole('button', { name: '친구' }).getAttribute('aria-pressed')).toBe('false')
  expect(screen.getByRole('button', { name: '거절' }).getAttribute('aria-pressed')).toBe('false')
})

it('한글 조합 중 Enter는 보내지 않는다', () => {
  const f = mockFetch()
  render(<App />)
  fireEvent.change(box(), { target: { value: '회의' } })
  fireEvent.keyDown(box(), { key: 'Enter', isComposing: true })
  expect(f).not.toHaveBeenCalled()
})

it('연속으로 눌러도 한 번만 보낸다', async () => {
  const f = mockFetch()
  render(<App />)
  fireEvent.change(box(), { target: { value: '회의' } })
  const form = box().form!
  fireEvent.submit(form)
  fireEvent.submit(form)
  await arrives()
  expect(f).toHaveBeenCalledTimes(1)
})

it('오류가 나면 쓴 내용과 태그가 돌아온다', async () => {
  mockFetch({ error: 'quota' }, 429)
  render(<App />)
  await click('부탁하고 싶을 때')
  await send('회의 못감')
  expect((await screen.findByRole('alert')).textContent).toContain('무료 한도')
  expect(box().value).toBe('회의 못감')
  expect(screen.getByRole('button', { name: '부탁' }).getAttribute('aria-pressed')).toBe('true')
})

it('인터넷이 끊기면 안내한다', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('x') }))
  render(<App />)
  await send('a')
  expect((await screen.findByRole('alert')).textContent).toContain('인터넷')
})

it('기록 저장이 안 돼도 문장은 보여 준다', async () => {
  mockFetch()
  vi.spyOn(storage, 'addEntry').mockRejectedValue(new Error('x'))
  render(<App />)
  await send('회의')
  await arrives()
  expect(screen.getByRole('status').textContent).toContain('기록')
})

it('예시는 호출도 저장도 하지 않는다', async () => {
  const f = mockFetch()
  render(<App />)
  await open('표현 다듬기')
  await click(/이번 일은 맡기 어렵습니다/)
  slide('2')
  expect(card()).toContain('맡지 않겠습니다')
  expect(screen.queryByRole('button', { name: '저장' })).toBeNull()
  expect(f).not.toHaveBeenCalled()
  expect(await storage.listEntries()).toEqual([])
})

it('고른 문장을 저장하면 돌아보기에서 그 문장을 보여 준다', async () => {
  mockFetch()
  render(<App />)
  await send('회의')
  await click('문장 2')
  await click('저장')
  await waitFor(async () =>
    expect((await storage.listEntries())[0]).toMatchObject({ favorite: true, choice: { tone: 'normal', index: 1 } }))
  await open(/^표현 돌아보기/)
  await click('저장한 문장')
  expect(screen.getByRole('button', { name: /회의 ?문장 2/ })).toBeTruthy()
})

it('지난 대화는 날짜별로 돌아보기에 모이고 지울 수 있다', async () => {
  await storage.addEntry({ text: '어제 일', recipient: '선배', situation: '사과' }, nine, Date.now() - DAY)
  await storage.addEntry({ text: '오늘 일' }, nine)
  const f = mockFetch()
  render(<App />)
  await open('표현 다듬기')
  expect(await screen.findByText('오늘 일')).toBeTruthy()
  expect(screen.queryByText('어제 일')).toBeNull()
  await open(/^표현 돌아보기/)
  const day = screen.getByRole('heading', { name: /^어제, .*월 .*일 .요일$/ }).closest('section')!
  await userEvent.click(within(day).getByRole('button', { name: /어제 일/ }))
  expect(within(day).getAllByText('사과').length).toBeGreaterThan(0)
  await click('이 대화 삭제')
  await waitFor(() => expect(screen.queryByRole('heading', { name: /^어제/ })).toBeNull())
  expect(f).not.toHaveBeenCalled()
})

it('상황을 골라 써 본 뒤 확인하고, 잘 떠올리면 고르는 화면으로 돌아온다', async () => {
  await storage.addEntry({ text: '약속 취소', recipient: '친구' }, nine, Date.now() - DAY)
  const f = mockFetch()
  render(<App />)
  await open(/^표현 돌아보기 1/)
  await click('떠올려 보기')
  await click(/약속 취소/)
  expect(screen.getByText(/어제 하려던 말/)).toBeTruthy()
  const veiled = screen.getAllByTestId('sentence').at(-1)!
  expect(veiled.getAttribute('aria-hidden')).toBe('true')
  await send('오늘은 못 가겠어')
  expect(veiled.getAttribute('aria-hidden')).toBe('false')
  expect(screen.getByText('오늘은 못 가겠어')).toBeTruthy()
  await click('잘 떠올랐어요')
  expect(await screen.findByText(/다 돌아봤어요/)).toBeTruthy()
  expect((await storage.listEntries())[0].level).toBe(1)
  expect(screen.getByRole('heading', { name: '잘 떠올린 표현' })).toBeTruthy()
  expect(f).not.toHaveBeenCalled()
})

it('원하는 상황을 순서와 상관없이 고르고, 다음에 다시를 누르면 목록에 남는다', async () => {
  await storage.addEntry({ text: '첫째' }, nine)
  await storage.addEntry({ text: '둘째' }, nine)
  render(<App />)
  await open(/^표현 돌아보기 2/)
  await click('떠올려 보기')
  const page = screen.getByRole('heading', { name: /어떤 말을 다시/ }).parentElement!
  expect(within(page).queryByText('문장 1')).toBeNull()
  await click(/둘째/)
  expect(screen.getByText(/^오늘 하려던 말/)).toBeTruthy()
  await click('다른 상황 고르기')
  await click(/첫째/)
  expect(box().value).toBe('')
  await click('모르겠어요')
  await click('다음에 다시')
  expect(screen.getByRole('button', { name: /첫째/ })).toBeTruthy()
  await click('메뉴')
  expect(screen.getByRole('button', { name: /^표현 돌아보기 2/ })).toBeTruthy()
})

it('돌아보고 와도 쓰던 내용이 남는다', async () => {
  render(<App />)
  await userEvent.type(box(), '쓰던 글')
  await open('표현 돌아보기')
  await click('문장 만들러 가기')
  expect(box().value).toBe('쓰던 글')
})

it('카드 바깥을 누르면 문장만 남고, 고른 문장과 말투는 기억한다', async () => {
  const f = vi.fn(async (url: string) => Response.json(url === '/api/tone' ? toned : made))
  vi.stubGlobal('fetch', f)
  render(<App />)
  await send('회의')
  await click('문장 2')
  slide('2')
  await waitFor(() => expect(card()).toBe('단호한 문장'))
  await userEvent.click(screen.getByTestId('sentence'))
  expect(screen.getByRole('slider')).toBeTruthy()
  await userEvent.click(screen.getByRole('heading', { name: '표현 다듬기' }))
  expect(screen.queryByRole('slider')).toBeNull()
  expect(screen.getByRole('button', { name: '문장 1' })).toBeTruthy()
  await click('단호한 문장')
  expect((screen.getByRole('slider') as HTMLInputElement).value).toBe('2')
  expect(f).toHaveBeenCalledTimes(2)
})

it('돌아보기에서 펼친 대화도 바깥을 누르면 접히고, 다른 대화를 누르면 그것이 펼쳐진다', async () => {
  await storage.addEntry({ text: '첫째' }, nine)
  await storage.addEntry({ text: '둘째' }, nine)
  render(<App />)
  await open(/^표현 돌아보기/)
  const opened = () => screen.queryAllByRole('button', { expanded: true }).map((b) => b.textContent)
  await click(/^첫째/)
  await click(/^둘째/)
  expect(opened()).toEqual(['둘째문장 1'])
  await click('문장 3')
  expect(opened()).toEqual(['둘째문장 3'])
  await userEvent.click(screen.getByRole('heading', { name: '표현 돌아보기' }))
  expect(opened()).toEqual([])
})

it('처음 화면은 소개와 입력창을 보여 주고, 보내면 대화로 넘어간다', async () => {
  await storage.addEntry({ text: '오늘 일' }, nine)
  mockFetch()
  render(<App />)
  expect(await screen.findByText(/다시 떠올려 볼 표현이 1개/)).toBeTruthy()
  expect(screen.queryByText('오늘 일')).toBeNull()
  await click('부탁하고 싶을 때')
  expect(box().placeholder).toContain('자료를')
  await send('자료 줘')
  expect(await screen.findByRole('heading', { name: '표현 다듬기' })).toBeTruthy()
  expect(screen.getByText('자료 줘')).toBeTruthy()
  await click('말결 처음 화면')
  expect(screen.getByRole('heading', { name: /꺼내보세요/ })).toBeTruthy()
  await click(/^지난 표현 돌아보기/)
  expect(screen.getByRole('heading', { name: '표현 돌아보기' })).toBeTruthy()
})

it('메뉴는 Esc나 바깥을 누르면 닫힌다', async () => {
  render(<App />)
  await click('메뉴')
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('navigation')).toBeNull()
  await click('메뉴')
  await userEvent.click(screen.getByRole('heading', { name: /꺼내보세요/ }))
  expect(screen.queryByRole('navigation')).toBeNull()
})

it('채팅에서 고른 사과 태그는 처음 화면으로 오면 비워진다', async () => {
  const f = mockFetch()
  render(<App />)
  await open('표현 다듬기')
  await click('사과')
  await click('말결 처음 화면')
  await send('늦음')
  await arrives()
  const [, init] = f.mock.calls[0] as unknown as [string, RequestInit]
  expect(JSON.parse(init.body as string)).toEqual({ text: '늦음' })
})

class FakeMic {
  static last: FakeMic
  onresult: ((e: unknown) => void) | null = null
  onerror: ((e: unknown) => void) | null = null
  onend: (() => void) | null = null
  start = vi.fn()
  abort = vi.fn()
  constructor() { FakeMic.last = this }
  say(...parts: string[]) { act(() => this.onresult?.({ results: parts.map((transcript) => [{ transcript }]) })) }
}

it('말한 내용을 쓰던 글 뒤에 받아쓰고, 저절로 보내지는 않는다', async () => {
  vi.stubGlobal('webkitSpeechRecognition', FakeMic)
  const f = mockFetch()
  render(<App />)
  await userEvent.type(box(), '선배한테')
  await click('말로 입력하기')
  FakeMic.last.say('모임')
  FakeMic.last.say('모임 못', ' 간다고')
  expect(box().value).toBe('선배한테 모임 못 간다고')
  act(() => FakeMic.last.onend?.())
  expect(screen.getByRole('button', { name: '말로 입력하기' })).toBeTruthy()
  expect(f).not.toHaveBeenCalled()
})

it('직접 고치거나 보내면 듣기를 멈춰 늦게 온 말이 덮어쓰지 않는다', async () => {
  vi.stubGlobal('webkitSpeechRecognition', FakeMic)
  mockFetch()
  render(<App />)
  await click('말로 입력하기')
  FakeMic.last.say('모임')
  await userEvent.type(box(), '에')
  FakeMic.last.say('다른 말')
  expect(box().value).toBe('모임에')
  await click('말로 입력하기')
  FakeMic.last.say('못 가')
  await click('보내기')
  FakeMic.last.say('늦게 온 말')
  await arrives()
  expect(screen.getByText('모임에 못 가')).toBeTruthy()
  expect(box().value).toBe('')
  expect(FakeMic.last.abort).toHaveBeenCalled()
})

it('마이크를 막아 두면 알리고, 지원하지 않는 브라우저에서는 버튼을 숨긴다', async () => {
  const { unmount } = render(<App />)
  expect(screen.queryByRole('button', { name: '말로 입력하기' })).toBeNull()
  unmount()
  vi.stubGlobal('webkitSpeechRecognition', FakeMic)
  render(<App />)
  await click('말로 입력하기')
  act(() => { FakeMic.last.onerror?.({ error: 'not-allowed' }); FakeMic.last.onend?.() })
  expect(screen.getByRole('alert').textContent).toContain('허용')
  expect(screen.getByRole('button', { name: '말로 입력하기' })).toBeTruthy()
})

it('고른 언어로 문장과 말투를 요청하고, 기록에도 언어를 남긴다', async () => {
  const f = vi.fn(async (url: string, _init: RequestInit) => Response.json(url === '/api/tone' ? toned : made))
  vi.stubGlobal('fetch', f)
  render(<App />)
  await userEvent.selectOptions(screen.getByRole('combobox'), '일본어')
  await send('못 가')
  await click('문장 1')
  slide('0')
  await waitFor(() => expect(card()).toBe('부드러운 문장'))
  expect(f.mock.calls.map(([, init]) => JSON.parse(init.body as string).language)).toEqual(['일본어', '일본어'])
  expect(screen.getByTestId('sentence').getAttribute('lang')).toBe('ja')
  expect((await storage.listEntries())[0].language).toBe('일본어')
  expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('일본어')
})

it('돌아보기에 성장 기록이 나온다', async () => {
  const { id } = await storage.addEntry({ text: '첫째' }, nine, Date.now() - DAY)
  await storage.addEntry({ text: '둘째' }, nine)
  await storage.gradeEntry(id, true)
  render(<App />)
  await open(/^표현 돌아보기/)
  expect(screen.getByText('모은 표현 2개 가운데 1개를 스스로 떠올렸어요.')).toBeTruthy()
  expect(screen.getByRole('img', { name: /0개에서 2개.*0개에서 1개/ })).toBeTruthy()
})

it('처음에는 브라우저 언어로, 지원하지 않으면 영어로 보여 준다', () => {
  localStorage.clear()
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr-FR', 'ja-JP'])
  const { unmount } = render(<App />)
  expect(screen.getByRole('heading', { name: /声にして/ })).toBeTruthy()
  unmount()
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr-FR'])
  render(<App />)
  expect(screen.getByRole('heading', { name: /on your mind/ })).toBeTruthy()
})

it('언어를 고르면 화면, 예시, 음성 입력, 요청이 모두 바뀌고 다음에도 기억한다', async () => {
  vi.stubGlobal('webkitSpeechRecognition', FakeMic)
  const f = mockFetch()
  const { unmount } = render(<App />)
  await userEvent.selectOptions(screen.getByRole('combobox'), 'English')
  expect(document.documentElement.lang).toBe('en')
  await click('Say no')
  expect(box().placeholder).toBe('How do I say no to this?')
  await click('Mentor')
  await click('Speak instead of typing')
  expect((FakeMic.last as unknown as { lang: string }).lang).toBe('en-US')
  FakeMic.last.say("can't come")
  await click('Send')
  await arrives()
  const [, init] = f.mock.calls[0] as unknown as [string, RequestInit]
  expect(JSON.parse(init.body as string)).toEqual({ text: "can't come", recipient: '선배', situation: '거절', language: '영어' })
  expect(document.querySelector('.shell')!.textContent!.replace('한국어', '')).not.toMatch(/(?!문장 )[가-힣]{2,}(?! \d)/)
  unmount()
  render(<App />)
  expect(screen.getByRole('button', { name: 'Say no' })).toBeTruthy()
})

it('오류도 고른 언어로 알리고, 다른 언어로 만든 기록에는 언어를 표시한다', async () => {
  await storage.addEntry({ text: '회의', recipient: '선배' }, nine)
  mockFetch({ error: 'quota' }, 429)
  render(<App />)
  await userEvent.selectOptions(screen.getByRole('combobox'), '中文')
  await send('去不了')
  expect((await screen.findByRole('alert')).textContent).toContain('免费额度')
  expect(screen.getByText('前辈', { selector: '.tag' })).toBeTruthy()
  expect(screen.getByText('한국어', { selector: '.tag' })).toBeTruthy()
})

const asks = { message: '사람을 판단하는 표현이군요.', candidates: [], question: '어떤 의미에 가까운가요?', options: ['겉모습만 보고 판단', '유형으로 나누기'] }
const suggests = { message: '', candidates: [{ word: '선입견', meaning: '미리 굳어진 생각' }, { word: '편견', meaning: '한쪽으로 치우친 생각' }], question: '', options: [] }
const replies = (...list: unknown[]) => {
  const f = vi.fn(async (_url: string, _init: RequestInit) => Response.json(list.length > 1 ? list.shift() : list[0]))
  vi.stubGlobal('fetch', f)
  return f
}
const sent = (f: ReturnType<typeof replies>, i: number) => JSON.parse(f.mock.calls[i][1].body as string)

it('단어 찾기는 질문에 답하고 후보를 확인한 뒤, 찾은 말로 문장을 만들 수 있다', async () => {
  const f = replies(asks, suggests)
  render(<App />)
  await click('단어·생각 찾기')
  expect(screen.queryByRole('button', { name: '친구' })).toBeNull()
  await send('사람 판단하는 거')
  await click('겉모습만 보고 판단')
  await screen.findByText('편견')
  expect(f.mock.calls.map(([url]) => url)).toEqual(['/api/find', '/api/find'])
  expect(sent(f, 1).turns.map((x: { role: string }) => x.role)).toEqual(['user', 'ai', 'user'])
  expect(await storage.listEntries()).toEqual([])
  await userEvent.click(screen.getAllByRole('button', { name: '이 말이 맞아요' })[1])
  expect(screen.getByRole('status').textContent).toBe('편견')
  await waitFor(async () => expect(await storage.listEntries()).toMatchObject([{ input: '사람 판단하는 거', drafts: ['편견'], meaning: '한쪽으로 치우친 생각' }]))
  await click('이 말로 문장 만들기')
  expect(box().value).toBe('편견')
  expect(screen.getByRole('heading', { name: '표현 다듬기' })).toBeTruthy()
  expect(f).toHaveBeenCalledTimes(2)
})

it('다른 의미라고 한 후보는 지우고, 모두 아니면 저절로 다시 찾는다', async () => {
  const f = replies(suggests, asks)
  render(<App />)
  await open('단어·생각 찾기')
  await send('판단')
  await userEvent.click((await screen.findAllByRole('button', { name: '다른 의미예요' }))[0])
  expect(screen.getByRole('button', { name: '다른 말 더 찾기' })).toBeTruthy()
  expect(f).toHaveBeenCalledTimes(1)
  await click('다른 의미예요')
  await screen.findByText('어떤 의미에 가까운가요?')
  expect(sent(f, 1).rejected).toEqual(['선입견', '편견'])
  await click('잘 모르겠어요. 다른 질문을 해주세요.')
  await waitFor(() => expect(f).toHaveBeenCalledTimes(3))
  expect(sent(f, 2).turns.at(-1).text).toContain('다른 질문')
})

it('찾다가 오류가 나면 쓴 말을 남기고 다시 시도할 수 있다', async () => {
  const f = vi.fn(async (_url: string, _init: RequestInit) => Response.json(suggests)).mockImplementationOnce(async () => Response.json({ error: 'busy' }, { status: 502 }))
  vi.stubGlobal('fetch', f)
  render(<App />)
  await open('단어·생각 찾기')
  await send('판단')
  expect((await screen.findByRole('alert')).textContent).toContain('잠시 뒤')
  await click('다시 시도')
  expect(await screen.findByText('선입견')).toBeTruthy()
  expect(sent(f, 1)).toEqual(sent(f, 0))
})

it('찾은 말은 돌아보기와 떠올려 보기에서 말투 조절 없이 나온다', async () => {
  await storage.addEntry({ text: '전기 꽂는 거', meaning: '콘센트를 늘리는 기구', choice: { tone: 'normal', index: 0 } }, ['멀티탭'])
  render(<App />)
  await open(/^표현 돌아보기/)
  await click(/전기 꽂는 거 ?멀티탭/)
  expect(screen.getByText('콘센트를 늘리는 기구')).toBeTruthy()
  expect(screen.queryByRole('slider')).toBeNull()
  await click('다시 떠올리기')
  expect(screen.queryByText('콘센트를 늘리는 기구')).toBeNull()
  await click('모르겠어요')
  expect(screen.getByText('콘센트를 늘리는 기구')).toBeTruthy()
})
