import { useEffect, useRef, useState } from 'react'
import { RECIPIENTS, SITUATIONS, type ConvertInput, type ErrorCode, type Recipient, type Situation } from '../shared/types'
import { codeOf, requestDrafts } from './api'
import Field from './Field'
import { useLanguage } from './i18n'
import Icon from './Icon'
import type { View } from './Menu'
import Modes, { type Mode } from './Modes'
import Original from './Original'
import ResultCard from './ResultCard'
import Robot from './Robot'
import * as storage from './storage'
import { isToday } from './text'

/** 처음 화면의 상황 네 가지 */
const CASES = [
  { situation: '거절', icon: 'talk' },
  { situation: '부탁', icon: 'ask' },
  { situation: '감사', icon: 'heart' },
  { situation: '의견 전달', icon: 'work' },
] as const

interface Props {
  entries: storage.Entry[]
  view: View
  goTo: (view: View) => void
  /** 처음 화면에서 고른 기능 */
  mode: Mode
  setMode: (mode: Mode) => void
  text: string
  setText: (text: string | ((now: string) => string)) => void
  /** 단어·생각 찾기를 시작한다. */
  onFind: (text: string) => void
  /** 기록을 바꾸고 목록을 새로 읽는다. */
  change: (work: () => Promise<unknown>) => Promise<void>
  patch: (id: number, values: storage.EntryPatch) => void
}

interface TagsProps<T extends string> {
  label: string
  options: readonly T[]
  names: Record<T, string>
  value?: T
  onChange: (value?: T) => void
}

function Tags<T extends string>({ label, options, names, value, onChange }: TagsProps<T>) {
  return (
    <div className="tags" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={o === value}
          // 입력창의 커서를 뺏지 않아, 쓰던 중에 고르고 바로 Enter를 누를 수 있다.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onChange(o === value ? undefined : o)}
        >
          {names[o]}
        </button>
      ))}
    </div>
  )
}

/** 오늘 대화가 없을 때 카드 쓰는 법을 보여 준다. AI를 호출하지 않고 기록에도 남기지 않는다. */
function Example() {
  const { t } = useLanguage()
  const [card, setCard] = useState(t.exampleCard)
  return (
    <>
      <Original {...card} label={t.example} input={t.samples.거절} />
      <div className="reply">
        <Robot />
        <ResultCard card={card} onChange={(values) => setCard((c) => ({ ...c, ...values }))} />
      </div>
    </>
  )
}

/** 처음 화면과 표현 다듬기. 입력창을 함께 써서 화면을 옮겨도 쓰던 글이 남는다. 메시지마다 따로 한 번만 호출하고 이전 대화는 보내지 않는다. */
export default function Chat({ entries, view, goTo, mode, setMode, text, setText, onFind, change, patch }: Props) {
  const { t, language } = useLanguage()
  const [recipient, setRecipient] = useState<Recipient>()
  const [situation, setSituation] = useState<Situation>()
  const [pending, setPending] = useState<ConvertInput | null>(null)
  /** 기록을 저장할 수 없는 브라우저에서 만든 문장 */
  const [unsaved, setUnsaved] = useState<(storage.Card & { input: string })[]>([])
  const [error, setError] = useState<ErrorCode>()
  const busy = useRef(false)
  const end = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const home = view === 'home'
  const hidden = !home && view !== 'chat'
  const finding = home && mode === 'find'

  const today = entries.filter((e) => isToday(e.createdAt) && e.meaning === undefined).reverse()
  const count = today.length + unsaved.length

  useEffect(() => {
    if (view === 'chat' && (count || pending)) end.current?.scrollIntoView?.({ block: 'end' })
  }, [view, count, pending, error])

  // 처음 화면에 없는 상황을 골라 둔 채 돌아오면, 보이지 않는 태그가 함께 보내지지 않게 비운다.
  useEffect(() => {
    if (home) setSituation((now) => (CASES.some((c) => c.situation === now) ? now : undefined))
  }, [home])

  const submit = async () => {
    const message: ConvertInput = { text: text.trim(), recipient, situation, language: language === '한국어' ? undefined : language }
    if (!message.text || busy.current) return
    busy.current = true
    goTo('chat')
    setPending(message)
    setText('')
    setError(undefined)
    try {
      const drafts = await requestDrafts(message)
      let saved = false
      await change(async () => {
        await storage.addEntry(message, drafts)
        saved = true
      })
      if (!saved) setUnsaved((list) => [...list, { ...message, input: message.text, drafts }])
      // 다음 말은 상대와 상황이 다를 수 있으니 태그를 비운다.
      setRecipient(undefined)
      setSituation(undefined)
    } catch (e) {
      setError(codeOf(e))
      setText((now) => now || message.text)
    } finally {
      busy.current = false
      setPending(null)
    }
  }

  const send = () => {
    if (!finding) return void submit()
    onFind(text.trim())
    setText('')
  }

  const people = <Tags label={t.toWhom} options={RECIPIENTS} names={t.recipients} value={recipient} onChange={setRecipient} />
  const due = storage.dueEntries(entries).length

  return (
    <div className={home ? 'home' : 'chat'} hidden={hidden}>
      {home ? (
        <header className="hello">
          <h1>{t.heroStart}<span>{t.heroEnd}</span></h1>
          <p className="lead">{t.lead}</p>
          <Modes mode={mode} onChange={setMode} />
        </header>
      ) : (
        <div className="feed">
          <h1>{t.modes.polish}</h1>
          <Modes mode="polish" onChange={(m) => m === 'find' && goTo('find')} />
          {!count && !pending && <Example key={language} />}
          {today.map((e) => (
            <article key={e.id}>
              <Original {...e} />
              <div className="reply">
                <Robot />
                <ResultCard card={e} onChange={(values) => patch(e.id, values)} favorite={e.favorite} />
              </div>
            </article>
          ))}
          {unsaved.map((m, i) => (
            <article key={`unsaved${i}`}>
              <Original {...m} />
              <div className="reply">
                <Robot />
                <ResultCard
                  card={m}
                  onChange={(values) => setUnsaved((list) => list.map((x, j) => (j === i ? { ...x, ...values } : x)))}
                />
              </div>
            </article>
          ))}
          {pending && (
            <article>
              <Original {...pending} input={pending.text} />
              <div className="reply">
                <Robot />
                <p className="result thinking" role="status">{t.making}</p>
              </div>
            </article>
          )}
          {error && <p className="error" role="alert">{t.errors[error] ?? t.errors.unknown}</p>}
        </div>
      )}

      <Field
        text={text}
        setText={setText}
        label={t.inputLabel}
        placeholder={finding ? t.findPlaceholder : situation ? t.samples[situation] : t.placeholder}
        disabled={!!pending && !finding}
        hidden={hidden}
        onSend={send}
        input={input}
        before={!home && (
          <>
            {people}
            <Tags label={t.situation} options={SITUATIONS} names={t.situations} value={situation} onChange={setSituation} />
          </>
        )}
      >
        {home && !finding && people}
      </Field>
      {home && (
        <>
          {finding ? (
            <section className="cases">
              <h2>{t.findCasesTitle}</h2>
              {t.findSamples.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    // 직접 쓰던 글은 지우지 않는다.
                    setText((now) => (!now.trim() || t.findSamples.includes(now) ? s : now))
                    input.current?.focus()
                  }}
                >
                  {s}
                </button>
              ))}
            </section>
          ) : (
            <section className="cases">
              <h2>{t.casesTitle}</h2>
              {CASES.map((c) => (
                <button
                  key={c.situation}
                  type="button"
                  aria-pressed={c.situation === situation}
                  onClick={() => {
                    setSituation(c.situation === situation ? undefined : c.situation)
                    input.current?.focus()
                  }}
                >
                  <Icon name={c.icon} />
                  {t.cases[c.situation]}
                </button>
              ))}
            </section>
          )}
          <button type="button" className="past" onClick={() => goTo('look')}>
            <strong>{t.past}</strong>
            <span>{due ? t.pastDue(due) : t.pastLead}</span>
            <Icon name="right" />
          </button>
        </>
      )}
      <div ref={end} />
    </div>
  )
}
