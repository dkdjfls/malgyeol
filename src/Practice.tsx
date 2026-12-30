import { useState } from 'react'
import { LANGUAGES, MAX_INPUT } from '../shared/types'
import { useLanguage } from './i18n'
import Original from './Original'
import ResultCard from './ResultCard'
import { dueEntries, type Choice, type Entry } from './storage'
import { dayLabel, onEnter, scrollToTop, tagsOf } from './text'

interface Props {
  entries: Entry[]
  /** 이 상황부터 바로 시작한다. 없으면 고르는 화면부터 보여 준다. */
  startId?: number
  onGrade: (id: number, remembered: boolean) => void
  onDone: () => void
}

/** 떠올려 볼 상황을 직접 고르고, 문장을 써 본 뒤 확인한다. AI를 호출하지 않는다. */
export default function Practice({ entries, startId, onGrade, onDone }: Props) {
  const { t } = useLanguage()
  const [id, setId] = useState(startId)
  const card = entries.find((e) => e.id === id)

  const open = (next?: number) => {
    setId(next)
    scrollToTop()
  }

  if (card) {
    return (
      <Question
        key={card.id}
        card={card}
        onBack={() => open()}
        onGrade={(remembered) => {
          onGrade(card.id, remembered)
          open()
        }}
      />
    )
  }

  const due = dueEntries(entries)
  const rest = entries.filter((e) => !due.includes(e))

  return (
    <div className="page">
      <div className="bar">
        <button type="button" onClick={onDone}>{t.toList}</button>
      </div>
      <h1>{t.practiceTitle}</h1>
      {due.length ? (
        <Situations title={t.dueTitle} entries={due} onPick={open} />
      ) : (
        <p className="lead">{t.practiceDone}</p>
      )}
      {rest.length > 0 && <Situations title={t.doneTitle} entries={rest} onPick={open} />}
    </div>
  )
}

interface SituationsProps {
  title: string
  entries: Entry[]
  onPick: (id: number) => void
}

/** 답이 미리 보이지 않도록 상황만 보여 준다. */
function Situations({ title, entries, onPick }: SituationsProps) {
  const { t, language } = useLanguage()
  return (
    <section className="day">
      <h2>{title}</h2>
      <ul>
        {entries.map((e) => (
          <li key={e.id}>
            <button type="button" className="row" onClick={() => onPick(e.id)}>
              <span className="row-tags">
                {tagsOf(e, t, language).map((tag) => <span key={tag} className="tag">{tag}</span>)}
                <span className="date">{dayLabel(e.createdAt, t)}</span>
              </span>
              <span className="after" lang={LANGUAGES[e.language ?? '한국어']}>{e.input}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

interface QuestionProps {
  card: Entry
  onBack: () => void
  onGrade: (remembered: boolean) => void
}

function Question({ card, onBack, onGrade }: QuestionProps) {
  const { t } = useLanguage()
  const [answer, setAnswer] = useState('')
  const [open, setOpen] = useState(false)
  const [choice, setChoice] = useState<Choice>(card.choice ?? { tone: 'normal', index: 0 })

  return (
    <div className="page practice">
      <div className="bar">
        <button type="button" onClick={onBack}>{t.otherSituation}</button>
      </div>
      <h1>{t.question}</h1>
      <Original {...card} label={t.meant(dayLabel(card.createdAt, t))} />
      {open ? (
        <div className="original mine">
          <p className="meta">{t.myAnswer}</p>
          <p className="said">{answer.trim() || t.noAnswer}</p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setOpen(true)
          }}
        >
          <div className="field">
            <textarea
              autoFocus
              rows={1}
              maxLength={MAX_INPUT}
              aria-label={t.answerLabel}
              placeholder={t.answerPlaceholder}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={onEnter(() => answer.trim() && setOpen(true))}
            />
            <button className="primary" type="submit">{answer.trim() ? t.check : t.dontKnow}</button>
          </div>
        </form>
      )}
      <ResultCard
        card={{ ...card, choice }}
        onChange={(values) => setChoice(values.choice ?? choice)}
        practice={open ? 'open' : 'veiled'}
      >
        <div className="actions">
          {open ? (
            <>
              <button type="button" onClick={() => onGrade(false)}>{t.notYet}</button>
              <button type="button" className="strong" onClick={() => onGrade(true)}>{t.remembered}</button>
            </>
          ) : (
            <span>{t.hint}</span>
          )}
        </div>
      </ResultCard>
    </div>
  )
}
