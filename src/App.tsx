import { useEffect, useState } from 'react'
import { LANGUAGES, type Language } from '../shared/types'
import Chat from './Chat'
import Finder from './Finder'
import { firstLanguage, LanguageContext, messagesOf, NATIVE_NAMES, rememberLanguage } from './i18n'
import LookBack from './LookBack'
import Menu, { type View } from './Menu'
import type { Mode } from './Modes'
import * as storage from './storage'
import { scrollToTop } from './text'
import { useFinder } from './useFinder'

export default function App() {
  const [view, setView] = useState<View>('home')
  const [entries, setEntries] = useState<storage.Entry[]>([])
  const [unsavable, setUnsavable] = useState(false)
  const [language, setLanguage] = useState(firstLanguage)
  const [mode, setMode] = useState<Mode>('polish')
  const [text, setText] = useState('')
  const t = messagesOf(language)

  useEffect(() => {
    document.documentElement.lang = LANGUAGES[language]
    document.title = t.title
    document.querySelector('meta[name=description]')?.setAttribute('content', t.description)
  }, [language, t])

  /** 기록을 바꾸고 목록을 다시 읽는다. 저장소를 못 쓰면 안내만 띄운다. */
  const change = async (work: () => Promise<unknown>) => {
    try {
      await work()
      setEntries(await storage.listEntries())
    } catch {
      setUnsavable(true)
    }
  }

  /** 카드를 바로 바꿔 보여 준 뒤 저장한다. */
  const patch = (id: number, values: storage.EntryPatch) => {
    setEntries((list) => list.map((e) => (e.id === id ? { ...e, ...values } : e)))
    void change(() => storage.updateEntry(id, values))
  }

  useEffect(() => {
    void change(async () => {})
  }, [])

  const finder = useFinder(language, (input, { word, meaning }) =>
    void change(() =>
      storage.addEntry(
        { text: input, meaning, choice: { tone: 'normal', index: 0 }, language: language === '한국어' ? undefined : language },
        [word],
      ),
    ),
  )

  const goTo = (next: View, day?: number) => {
    setView(next)
    requestAnimationFrame(() => {
      if (day) document.getElementById(`day-${day}`)?.scrollIntoView?.()
      else if (next === 'home' || next === 'look') scrollToTop()
    })
  }

  return (
    <LanguageContext value={language}>
    <div className="shell">
      <header className="top">
        <button type="button" className="logo" aria-label={`${t.brand} ${t.homeView}`} onClick={() => goTo('home')}>{t.brand}</button>
        {/* 화면 글, 예시, 음성 입력, 결과 문장이 모두 이 언어를 따른다. */}
        <select
          aria-label={t.language}
          value={language}
          onChange={(e) => {
            const next = e.target.value as Language
            setLanguage(next)
            rememberLanguage(next)
          }}
        >
          {Object.entries(NATIVE_NAMES).map(([key, name]) => (
            <option key={key} value={key} lang={LANGUAGES[key as Language]}>{name}</option>
          ))}
        </select>
        <Menu view={view} entries={entries} goTo={goTo} />
      </header>
      <main>
        {unsavable && <p className="notice" role="status">{t.storageNotice}</p>}
        {/* 돌아보고 와도 쓰던 내용이 남도록 숨기기만 한다. */}
        <Chat
          entries={entries}
          view={view}
          goTo={goTo}
          mode={mode}
          setMode={setMode}
          text={text}
          setText={setText}
          onFind={(said) => {
            goTo('find')
            finder.start(said)
          }}
          change={change}
          patch={patch}
        />
        <Finder
          finder={finder}
          hidden={view !== 'find'}
          onPolish={() => goTo('chat')}
          onUse={(word) => {
            setText(word)
            goTo('chat')
          }}
        />
        {view === 'look' && <LookBack entries={entries} change={change} patch={patch} onStart={() => goTo('home')} />}
      </main>
    </div>
    </LanguageContext>
  )
}
