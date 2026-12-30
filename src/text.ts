import type { KeyboardEvent } from 'react'
import type { ConvertInput, Language } from '../shared/types'
import { NATIVE_NAMES, type Messages } from './i18n'

/** 문장 옆에 붙이는 표시. 언어는 지금 화면과 다를 때만 적는다. */
export const tagsOf = ({ language = '한국어', recipient, situation }: Omit<ConvertInput, 'text'>, t: Messages, shown: Language): string[] =>
  [language !== shown && NATIVE_NAMES[language], recipient && t.recipients[recipient], situation && t.situations[situation]].filter((tag) => !!tag) as string[]

const midnight = (t: number) => new Date(t).setHours(0, 0, 0, 0)

export const isToday = (time: number) => midnight(time) === midnight(Date.now())

/** 12월 24일 목요일. 올해가 아니면 연도도 붙는다. */
function fullDate(time: number, t: Messages, now: number): string {
  const year = new Date(time).getFullYear() === new Date(now).getFullYear() ? undefined : 'numeric'
  return new Intl.DateTimeFormat(t.locale, { year, month: 'long', day: 'numeric', weekday: 'long' }).format(time)
}

/** 오늘, 어제, 12월 24일 목요일 */
export function dayLabel(time: number, t: Messages, now = Date.now()): string {
  const days = Math.round((midnight(now) - midnight(time)) / 86_400_000)
  if (days <= 0) return t.today
  if (days === 1) return t.yesterday
  return fullDate(time, t, now)
}

/** 오늘과 어제에도 날짜를 붙인다: 오늘, 12월 27일 일요일 */
export function dateLabel(time: number, t: Messages, now = Date.now()): string {
  const [short, full] = [dayLabel(time, t, now), fullDate(time, t, now)]
  return short === full ? full : t.dayAndDate(short, full)
}

/** 넓은 화면에서는 main이, 휴대폰에서는 창이 스크롤된다. */
export function scrollToTop() {
  window.scrollTo?.({ top: 0 })
  document.querySelector('main')?.scrollTo?.({ top: 0 })
}

/** 최신순 목록을 날짜별로 묶는다. */
export function byDay<T extends { createdAt: number }>(items: T[]): { key: number; items: T[] }[] {
  const days: { key: number; items: T[] }[] = []
  for (const item of items) {
    const key = midnight(item.createdAt)
    const last = days.at(-1)
    if (last?.key === key) last.items.push(item)
    else days.push({ key, items: [item] })
  }
  return days
}

/** Enter로 보내고 Shift+Enter로 줄을 바꾼다. 한글 조합을 끝내는 Enter로는 보내지 않는다. */
export const onEnter = (send: () => void) => (e: KeyboardEvent) => {
  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
  e.preventDefault()
  send()
}
