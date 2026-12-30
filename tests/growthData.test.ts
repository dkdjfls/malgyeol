import { expect, it } from 'vitest'
import { growthDays, growthStages, tickStep } from '../src/growthData'
import type { Entry } from '../src/storage'

const DAY = 86_400_000
const now = new Date(2026, 11, 30, 15).getTime()
const entry = (ago: number, more: Partial<Entry> = {}): Entry =>
  ({ id: ago, input: 'a', drafts: ['a'], favorite: false, createdAt: now - ago * DAY, ...more })

it('날마다 쌓인 수를 세고, 짧으면 7일을 보여 준다', () => {
  const days = growthDays([entry(3, { recalledAt: now - DAY }), entry(1), entry(0)], now)
  expect(days.map((d) => d.made)).toEqual([0, 0, 0, 1, 1, 2, 3])
  expect(days.map((d) => d.recalled)).toEqual([0, 0, 0, 0, 0, 1, 1])
})
it('첫 기록부터 보여 주고, 30일보다 오래된 기록은 시작 값에 더한다', () => {
  expect(growthDays([entry(9)], now)).toHaveLength(10)
  const days = growthDays([entry(100), entry(2)], now)
  expect(days).toHaveLength(30)
  expect([days[0].made, days[29].made]).toEqual([1, 2])
})
it('떠올린 날을 남기지 않던 예전 기록은 다음 복습 날짜로 셈한다', () => {
  const days = growthDays([entry(5, { level: 2, reviewAt: now + 2 * DAY })], now)
  expect(days.map((d) => d.recalled)).toEqual([0, 0, 0, 0, 0, 1, 1])
})
it('떠올린 횟수로 단계를 나눈다', () => {
  const list = [undefined, 0, 1, 2, 3, 5].map((level, i) => entry(i, { level }))
  expect(growthStages(list).map((s) => s.count)).toEqual([2, 2, 1, 1])
})
it('눈금은 깔끔한 정수다', () => {
  expect([1, 3, 10, 11, 90].map(tickStep)).toEqual([1, 2, 5, 10, 50])
})
