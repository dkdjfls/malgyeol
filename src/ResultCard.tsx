import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LANGUAGES, TONES, type ErrorCode } from '../shared/types'
import { codeOf, requestTones } from './api'
import { useLanguage } from './i18n'
import { sentenceOf, type Card, type EntryPatch } from './storage'
import { useClickOutside } from './useClickOutside'

interface Props {
  card: Card
  onChange: (values: EntryPatch) => void
  /** 저장할 수 있는 카드에만 넘긴다. */
  favorite?: boolean
  /** 고른 문장이 있으면 처음부터 펼쳐 둔다. */
  startOpen?: boolean
  /** 떠올려 보기에서 쓰는 카드. veiled면 문장이 흐릿하고, AI를 호출하지 않는다. */
  practice?: 'veiled' | 'open'
  /** 복사와 저장 대신 놓을 버튼 */
  children?: ReactNode
}

/** 바꾼 문장 카드. 문장을 고른 다음 말투를 바꾼다. 말투는 처음 바꿀 때만 AI를 호출한다. */
export default function ResultCard({ card, onChange, favorite, startOpen = false, practice, children }: Props) {
  const { drafts, meaning, toned, choice, recipient, situation, language } = card
  const { t } = useLanguage()
  const lang = LANGUAGES[language ?? '한국어']
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<ErrorCode>()
  const [copyState, setCopyState] = useState<'copy' | 'copied' | 'copyFailed'>('copy')
  const [open, setOpen] = useState(startOpen)
  const busy = useRef(false)
  const root = useRef<HTMLElement>(null)
  const sentence = sentenceOf(card)

  useEffect(() => setCopyState('copy'), [sentence, open])

  // 바깥을 누르면 접혀서 문장만 남는다. 고른 문장과 말투는 기억한다.
  useClickOutside(root, open && !practice && !loading, () => setOpen(false))

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopyState('copied')
    } catch {
      setCopyState('copyFailed')
    }
  }

  if (!choice || (!open && !practice)) {
    return (
      <section ref={root} className="result" data-tone="normal" aria-label={t.result}>
        <div className="result-head">{t.pick}</div>
        <div className="drafts">
          {drafts.map((d, index) => (
            <button
              key={d}
              lang={lang}
              type="button"
              aria-current={index === choice?.index || undefined}
              onClick={() => {
                if (index !== choice?.index) onChange({ choice: { tone: 'normal', index } })
                setError(undefined)
                setOpen(true)
              }}
            >
              {index === choice?.index ? sentence : d}
            </button>
          ))}
        </div>
      </section>
    )
  }

  const { index } = choice
  const ready = toned?.[index]
  const at = TONES.indexOf(choice.tone)

  const changeTone = async (next: number) => {
    const key = TONES[next]
    if (busy.current) return
    setError(undefined)
    if (key === 'normal' || ready) return onChange({ choice: { tone: key, index } })
    busy.current = true
    setLoading(true)
    try {
      const both = await requestTones({ text: drafts[index], recipient, situation, language })
      onChange({ toned: { ...toned, [index]: both }, choice: { tone: key, index } })
    } catch (e) {
      setError(codeOf(e))
    } finally {
      busy.current = false
      setLoading(false)
    }
  }

  const versions = { soft: ready?.soft, normal: drafts[index], firm: ready?.firm }

  return (
    <section
      ref={root}
      className={`result${practice === 'veiled' ? ' veiled' : ''}`}
      data-tone={choice.tone}
      aria-label={t.result}
      aria-busy={loading}
    >
      <div className="result-head">
        <span role="status">{loading ? t.changingTone : meaning === undefined ? t.result : t.foundWord}</span>
        {!practice && drafts.length > 1 && (
          <button type="button" disabled={loading} onClick={() => setOpen(false)}>{t.otherDrafts}</button>
        )}
      </div>
      {/* 받아 둔 말투를 겹쳐 두어 바꿔도 카드 크기가 흔들리지 않는다. */}
      <div className="sentences" aria-live="polite">
        {TONES.map((key) => {
          const on = key === choice.tone
          return versions[key] && (
            <p
              key={key}
              lang={lang}
              className={`${key}${on ? ' on' : ''}`}
              data-testid={on ? 'sentence' : undefined}
              aria-hidden={!on || practice === 'veiled'}
            >
              {versions[key]}
            </p>
          )
        })}
      </div>
      {meaning && practice !== 'veiled' && <p>{meaning}</p>}
      {/* 찾은 단어는 말투를 바꿀 문장이 아니다. */}
      {meaning === undefined && (!practice || ready) && (
        <div className="tone">
          <input
            type="range"
            min={0}
            max={TONES.length - 1}
            step={1}
            value={at}
            disabled={loading}
            aria-label={t.tone}
            aria-valuetext={t.tones[TONES[at]]}
            onChange={(e) => void changeTone(Number(e.target.value))}
          />
          <div className="labels" aria-hidden="true">
            {TONES.map((key, i) => (
              <span key={key} className={i === at ? 'on' : ''} onClick={() => void changeTone(i)}>{t.tones[key]}</span>
            ))}
          </div>
        </div>
      )}
      {error && <p className="error" role="alert">{t.errors[error] ?? t.errors.unknown}</p>}
      {children ?? (
        <div className="actions">
          <button type="button" onClick={() => copy(sentence)}>{t[copyState]}</button>
          {favorite !== undefined && (
            <button type="button" aria-pressed={favorite} onClick={() => onChange({ favorite: !favorite })}>
              {favorite ? t.saved : t.save}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
