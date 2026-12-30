import { useEffect, type ReactNode, type RefObject } from 'react'
import { MAX_INPUT } from '../shared/types'
import { useLanguage } from './i18n'
import Icon from './Icon'
import { onEnter } from './text'
import { useDictation } from './useDictation'

interface Props {
  text: string
  setText: (text: string) => void
  label: string
  placeholder: string
  disabled: boolean
  /** 화면에서 가려졌을 때는 듣지 않는다. */
  hidden: boolean
  onSend: () => void
  input?: RefObject<HTMLTextAreaElement | null>
  /** 입력창 위에 놓을 태그 */
  before?: ReactNode
  /** 입력창 안에 놓을 태그 */
  children?: ReactNode
}

/** 글이나 말로 적어 보내는 입력창 */
export default function Field({ text, setText, label, placeholder, disabled, hidden, onSend, input, before, children }: Props) {
  const { t, language } = useLanguage()
  const mic = useDictation()

  // 언어를 바꾸면 새 언어로 다시 듣도록 멈춘다.
  useEffect(() => mic.stop(), [hidden, language])

  const dictate = () => {
    if (mic.listening) return mic.stop()
    const said = text.trim()
    mic.start(t.locale, (spoken) => setText([said, spoken].filter(Boolean).join(' ').slice(0, MAX_INPUT)))
  }
  const send = () => {
    if (disabled || !text.trim()) return
    mic.stop()
    onSend()
  }

  return (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
    >
      {before}
      <div className="field">
        <textarea
          ref={input}
          autoFocus
          rows={1}
          maxLength={MAX_INPUT}
          aria-label={label}
          placeholder={mic.listening ? t.listening : placeholder}
          value={text}
          onChange={(e) => {
            // 직접 고치기 시작하면 듣기를 멈춰, 고친 글이 덮이지 않게 한다.
            mic.stop()
            setText(e.target.value)
          }}
          onKeyDown={onEnter(send)}
        />
        {children}
        {mic.supported && (
          <button
            type="button"
            className={mic.listening ? 'round listening' : 'round'}
            aria-label={mic.listening ? t.stopSpeaking : t.speak}
            disabled={disabled}
            onClick={dictate}
          >
            <Icon name={mic.listening ? 'stop' : 'mic'} />
          </button>
        )}
        <button className="primary round" type="submit" aria-label={t.send} disabled={disabled || !text.trim()}>
          <Icon name="up" />
        </button>
      </div>
      {mic.error && <p className="error" role="alert">{t.micErrors[mic.error]}</p>}
    </form>
  )
}
