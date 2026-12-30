import { useRef, useState } from 'react'
import { LANGUAGES } from '../shared/types'
import Growth from './Growth'
import { useLanguage } from './i18n'
import Original from './Original'
import Practice from './Practice'
import ResultCard from './ResultCard'
import * as storage from './storage'
import { byDay, dateLabel, tagsOf } from './text'
import { useClickOutside } from './useClickOutside'

interface Props {
  entries: storage.Entry[]
  change: (work: () => Promise<unknown>) => Promise<void>
  patch: (id: number, values: storage.EntryPatch) => void
  onStart: () => void
}

/** 날짜별로 지난 대화를 보고, 그때의 표현을 다시 떠올린다. */
export default function LookBack({ entries, change, patch, onStart }: Props) {
  const { t, language } = useLanguage()
  const [practice, setPractice] = useState<{ startId?: number } | null>(null)
  const [onlySaved, setOnlySaved] = useState(false)
  const [openId, setOpenId] = useState<number>()
  const openItem = useRef<HTMLLIElement>(null)
  // 다른 대화를 눌러 새로 펼친 것까지 접지 않도록, 지금 펼친 것만 접는다.
  useClickOutside(openItem, openId !== undefined && !practice, () => setOpenId((now) => (now === openId ? undefined : now)))

  if (practice) {
    return (
      <Practice
        entries={entries}
        startId={practice.startId}
        onGrade={(id, remembered) => void change(() => storage.gradeEntry(id, remembered))}
        onDone={() => setPractice(null)}
      />
    )
  }

  const due = storage.dueEntries(entries)
  const shown = onlySaved ? entries.filter((e) => e.favorite) : entries

  if (!entries.length) {
    return (
      <div className="page">
        <h1>{t.lookView}</h1>
        <p className="lead">{t.empty}</p>
        <button type="button" className="primary" onClick={onStart}>{t.start}</button>
      </div>
    )
  }

  return (
    <div className="page">
      <h1>{t.lookView}</h1>
      <div className="due">
        <p>
          {due.length ? t.due(due.length) : t.noDue}
        </p>
        <button type="button" className="primary" onClick={() => setPractice({})}>{t.practice}</button>
      </div>

      <Growth entries={entries} />

      <div className="bar">
        <button type="button" aria-pressed={!onlySaved} onClick={() => setOnlySaved(false)}>{t.all}</button>
        <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved(true)}>{t.onlySaved}</button>
        <button
          type="button"
          className="quiet"
          onClick={() => window.confirm(t.confirmClear) && change(storage.clearEntries)}
        >
          {t.clear}
        </button>
      </div>
      {!shown.length && <p className="lead">{t.savedEmpty}</p>}

      {byDay(shown).map((day) => (
        <section key={day.key} id={`day-${day.key}`} className="day">
          <h2>{dateLabel(day.key, t)}</h2>
          <ul>
            {day.items.map((e) => {
              const open = e.id === openId
              return (
                <li key={e.id} ref={open ? openItem : undefined}>
                  <button type="button" className="row" aria-expanded={open} onClick={() => setOpenId(open ? undefined : e.id)}>
                    <span className="row-tags">
                      {tagsOf(e, t, language).map((tag) => <span key={tag} className="tag">{tag}</span>)}
                      {e.favorite && <span className="tag kept">{t.keptTag}</span>}
                    </span>
                    <span className="before" lang={LANGUAGES[e.language ?? '한국어']}>{e.input}</span>
                    <span className="after" lang={LANGUAGES[e.language ?? '한국어']}>{storage.sentenceOf(e)}</span>
                  </button>
                  {open && (
                    <div className="opened">
                      <Original {...e} />
                      <ResultCard card={e} onChange={(values) => patch(e.id, values)} favorite={e.favorite} startOpen />
                      <div className="bar">
                        <button type="button" onClick={() => setPractice({ startId: e.id })}>{t.again}</button>
                        <button type="button" className="quiet" onClick={() => change(() => storage.removeEntry(e.id))}>
                          {t.remove}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
