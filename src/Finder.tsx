import { useEffect, useRef, useState } from 'react'
import { LANGUAGES } from '../shared/types'
import Field from './Field'
import { useLanguage } from './i18n'
import Modes from './Modes'
import Robot from './Robot'
import type { FinderState, Turn } from './useFinder'

interface Props {
  finder: FinderState
  hidden: boolean
  onPolish: () => void
  /** 찾은 말을 표현 다듬기로 가져간다. */
  onUse: (word: string) => void
}

/** 기억나지 않는 단어나 정리되지 않은 생각을 대화로 찾는다. */
export default function Finder({ finder, hidden, onPolish, onUse }: Props) {
  const { t, language } = useLanguage()
  const { turns, found, pending, error } = finder
  const [text, setText] = useState('')
  const [copyState, setCopyState] = useState<'copy' | 'copied' | 'copyFailed'>('copy')
  const end = useRef<HTMLDivElement>(null)
  const lang = LANGUAGES[language]

  useEffect(() => {
    if (!hidden && turns.length) end.current?.scrollIntoView?.({ block: 'end' })
  }, [hidden, turns.length, pending, error, found])
  useEffect(() => setCopyState('copy'), [found])

  const copy = async (word: string) => {
    try {
      await navigator.clipboard.writeText(word)
      setCopyState('copied')
    } catch {
      setCopyState('copyFailed')
    }
  }

  const reply = (turn: Extract<Turn, { role: 'ai' }>, active: boolean) => (
    <section className="result ask" aria-label={t.modes.find}>
      {turn.message && <p>{turn.message}</p>}
      {turn.candidates.length > 0 && (
        <ul className="candidates" lang={lang}>
          {turn.candidates.map(({ word, meaning }) => {
            const no = turn.rejected.includes(word)
            return (
              <li key={word} className={no ? 'no' : undefined}>
                <strong>{word}</strong>
                <p>{meaning}</p>
                {active && !no && (
                  <div className="actions">
                    <button type="button" className="strong" onClick={() => finder.accept({ word, meaning })}>{t.right}</button>
                    <button type="button" onClick={() => finder.reject(word)}>{t.wrong}</button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {active && turn.rejected.length > 0 && (
        <button type="button" className="strong" onClick={() => finder.say(t.notThese(turn.rejected.join(', ')))}>{t.searchMore}</button>
      )}
      {turn.question && <p className="asked">{turn.question}</p>}
      {active && turn.question && (
        <div className="drafts">
          {turn.options.map((o) => <button key={o} type="button" onClick={() => finder.say(o)}>{o}</button>)}
          <button type="button" className="unsure" onClick={() => finder.say(t.askOther)}>{t.askOther}</button>
        </div>
      )}
    </section>
  )

  return (
    <div className="chat" hidden={hidden}>
      <div className="feed">
        <h1>{t.modes.find}</h1>
        <Modes mode="find" onChange={(m) => m === 'polish' && onPolish()} />
        {!turns.length && (
          <div className="reply">
            <Robot />
            <section className="result ask" aria-label={t.modes.find}>
              <p>{t.findIntro}</p>
              <div className="drafts">
                {t.findSamples.map((s) => <button key={s} type="button" onClick={() => finder.say(s)}>{s}</button>)}
              </div>
            </section>
          </div>
        )}
        {turns.map((turn, i) =>
          turn.role === 'user' ? (
            <p key={i} className="said">{turn.text}</p>
          ) : (
            <div key={i} className="reply">
              <Robot />
              {reply(turn, i === turns.length - 1 && !pending && !found)}
            </div>
          ),
        )}
        {pending && (
          <div className="reply">
            <Robot />
            <p className="result thinking" role="status">{t.searching}</p>
          </div>
        )}
        {error && (
          <div className="failed">
            <p className="error" role="alert">{t.errors[error] ?? t.errors.unknown}</p>
            <button type="button" onClick={finder.retry}>{t.retry}</button>
          </div>
        )}
        {found && (
          <div className="reply">
            <Robot />
            <section className="result" data-tone="soft" aria-label={t.foundWord}>
              <p>{t.foundWord}</p>
              <div className="found" lang={lang}>
                <strong role="status">{found.word}</strong>
                <p>{found.meaning}</p>
              </div>
              <div className="actions">
                <button type="button" onClick={() => copy(found.word)}>{t[copyState]}</button>
                <button type="button" onClick={finder.reset}>{t.findNew}</button>
                <button type="button" className="strong" onClick={() => onUse(found.word)}>{t.useWord}</button>
              </div>
            </section>
          </div>
        )}
      </div>
      <Field
        text={text}
        setText={setText}
        label={t.findPlaceholder}
        placeholder={turns.length && !found ? t.findMore : t.findPlaceholder}
        disabled={pending}
        hidden={hidden}
        onSend={() => {
          finder.say(text.trim())
          setText('')
        }}
      />
      <div ref={end} />
    </div>
  )
}
