import type { Stage } from './i18n'
import { recalledAt, type Entry } from './storage'

/** 잘 떠올린 횟수(level)로 나눈 단계. 5번 연달아 떠올리면 내 표현이 된다. */
const STAGES: { key: Stage; from: number }[] = [
  { key: 'fresh', from: 0 },
  { key: 'growing', from: 1 },
  { key: 'familiar', from: 3 },
  { key: 'mine', from: 5 },
]
const MAX_DAYS = 30
const MIN_DAYS = 7

export interface Day {
  time: number
  /** 그날까지 모은 표현 수 */
  made: number
  /** 그 가운데 한 번이라도 떠올린 표현 수 */
  recalled: number
}

/** 첫 기록부터 오늘까지 날마다 쌓인 수. 짧으면 7일, 길면 최근 30일을 보여 준다. */
export function growthDays(entries: Entry[], now = Date.now()): Day[] {
  const dayBefore = (n: number) => {
    const d = new Date(now)
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - n)
    return d.getTime()
  }
  const first = Math.min(now, ...entries.map((e) => e.createdAt))
  let length = MIN_DAYS
  while (length < MAX_DAYS && dayBefore(length - 1) > first) length++
  return Array.from({ length }, (_, i) => {
    const ago = length - 1 - i
    const end = dayBefore(ago - 1)
    return {
      time: dayBefore(ago),
      made: entries.filter((e) => e.createdAt < end).length,
      recalled: entries.filter((e) => (recalledAt(e) ?? Infinity) < end).length,
    }
  })
}

export function growthStages(entries: Entry[]): { key: Stage; count: number }[] {
  return STAGES.map(({ key, from }, i) => ({
    key,
    count: entries.filter(({ level = 0 }) => level >= from && level < (STAGES[i + 1]?.from ?? Infinity)).length,
  }))
}

/** 눈금 세 개(0, 가운데, 맨 위)가 모두 깔끔한 정수가 되는 간격 */
export function tickStep(max: number): number {
  for (let unit = 1; ; unit *= 10) {
    const step = [1, 2, 5].find((n) => n * unit * 2 >= max)
    if (step) return step * unit
  }
}
