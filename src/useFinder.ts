import { useEffect, useRef, useState } from 'react'
import { MAX_AI_TURN, type Candidate, type ErrorCode, type FindReply } from '../shared/types'
import { codeOf, requestFind } from './api'
import { messagesOf } from './i18n'
import type { Language } from '../shared/types'

export type Turn = { role: 'user'; text: string } | ({ role: 'ai'; rejected: string[] } & FindReply)

/** AI에게 다시 보여 줄, 앞에서 AI가 한 말 */
const aiText = ({ message, candidates, question, options }: FindReply) =>
  [message, ...candidates.map((c) => `- ${c.word}: ${c.meaning}`), question, options.join(' / ')]
    .filter(Boolean)
    .join('\n')
    .slice(0, MAX_AI_TURN)

/** 단어·생각 찾기 대화. 한 번 말할 때마다 AI를 한 번 호출한다. */
export function useFinder(language: Language, save: (input: string, found: Candidate) => void) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [found, setFound] = useState<Candidate>()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<ErrorCode>()
  /** 새로 시작하면 바뀌어, 앞 대화의 늦은 답을 버리게 한다. */
  const session = useRef(0)
  const busy = useRef(false)
  const t = messagesOf(language)

  const reset = () => {
    session.current++
    busy.current = false
    setTurns([])
    setFound(undefined)
    setPending(false)
    setError(undefined)
  }
  useEffect(reset, [language])

  const ask = async (list: Turn[]) => {
    if (busy.current) return
    busy.current = true
    const mine = session.current
    setTurns(list)
    setPending(true)
    setError(undefined)
    try {
      const reply = await requestFind({
        turns: list.map((turn) => (turn.role === 'user' ? turn : { role: 'ai', text: aiText(turn) })),
        rejected: list.flatMap((turn) => (turn.role === 'ai' ? turn.rejected : [])),
        language: language === '한국어' ? undefined : language,
      })
      if (mine === session.current) setTurns([...list, { role: 'ai', rejected: [], ...reply }])
    } catch (e) {
      if (mine === session.current) setError(codeOf(e))
    } finally {
      if (mine === session.current) {
        busy.current = false
        setPending(false)
      }
    }
  }

  const start = (text: string) => {
    reset()
    void ask([{ role: 'user', text }])
  }

  return {
    turns,
    found,
    pending,
    error,
    reset,
    start,
    /** 이미 찾은 뒤에 쓴 말은 새로 찾는 것으로 본다. */
    say: (text: string) => (found || !turns.length ? start(text) : void ask([...turns, { role: 'user', text }])),
    retry: () => void ask(turns),
    accept: (candidate: Candidate) => {
      const first = turns[0]
      if (found || first?.role !== 'user') return
      setFound(candidate)
      save(first.text, candidate)
    },
    /** 후보를 하나씩 지운다. 모두 지우면 바로 다른 방향으로 다시 찾는다. */
    reject: (word: string) => {
      const last = turns.at(-1)
      if (busy.current || last?.role !== 'ai') return
      const rejected = [...last.rejected, word]
      const list: Turn[] = [...turns.slice(0, -1), { ...last, rejected }]
      if (rejected.length < last.candidates.length) setTurns(list)
      else void ask([...list, { role: 'user', text: t.noneMatch }])
    },
  }
}

export type FinderState = ReturnType<typeof useFinder>
