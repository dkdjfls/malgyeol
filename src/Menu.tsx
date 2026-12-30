import { useRef, useState } from 'react'
import { useLanguage } from './i18n'
import Icon from './Icon'
import { dueEntries, type Entry } from './storage'
import { byDay, dateLabel } from './text'
import { useClickOutside } from './useClickOutside'

export type View = 'home' | 'chat' | 'find' | 'look'

interface Props {
  view: View
  entries: Entry[]
  goTo: (view: View, day?: number) => void
}

/** 로고 옆 메뉴. 바깥을 누르거나 Esc를 누르면 닫힌다. */
export default function Menu({ view, entries, goTo }: Props) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useClickOutside(root, open, () => setOpen(false))

  const due = dueEntries(entries).length
  const pick = (next: View, day?: number) => {
    setOpen(false)
    goTo(next, day)
  }
  const current = (v: View) => (view === v ? 'page' : undefined)

  return (
    <div
      ref={root}
      className="menu"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        button.current?.focus()
      }}
    >
      <button ref={button} type="button" className="round" aria-label={t.menu} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="menu" />
      </button>
      {open && (
        <nav aria-label={t.menu}>
          <button type="button" aria-current={current('home')} onClick={() => pick('home')}>{t.homeView}</button>
          <button type="button" aria-current={current('chat')} onClick={() => pick('chat')}>{t.modes.polish}</button>
          <button type="button" aria-current={current('find')} onClick={() => pick('find')}>{t.modes.find}</button>
          <button type="button" aria-current={current('look')} onClick={() => pick('look')}>
            {t.lookView}{' '}
            {due > 0 && <span className="count" aria-label={t.left(due)}>{due}</span>}
          </button>
          {entries.length > 0 && <h2>{t.byDate}</h2>}
          {byDay(entries).map((d) => (
            <button key={d.key} type="button" className="date-link" onClick={() => pick('look', d.key)}>
              {dateLabel(d.key, t)} <span>{d.items.length}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
