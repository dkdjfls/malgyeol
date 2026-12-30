import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { ConvertInput, Toned, ToneKey } from '../shared/types'

/** 문장 여러 개 가운데 지금 고른 것과 그 말투 */
export interface Choice {
  tone: ToneKey
  index: number
}

/** 바꾼 문장 카드 한 장에 필요한 것 */
export interface Card extends Omit<ConvertInput, 'text'> {
  drafts: string[]
  /** 단어·생각 찾기로 찾은 말이면 그 뜻. 이때 drafts에는 찾은 말만 있다. */
  meaning?: string
  /** 말투까지 받아 둔 문장. 열쇠는 drafts의 순서다. */
  toned?: Record<number, Toned>
  /** 아직 고르지 않았으면 없다. */
  choice?: Choice
}

export interface Entry extends Card {
  id: number
  input: string
  favorite: boolean
  createdAt: number
  /** 연달아 잘 떠올린 횟수 */
  level?: number
  /** 이 시각부터 다시 복습한다. 없으면 아직 복습하지 않은 카드다. */
  reviewAt?: number
  /** 처음으로 잘 떠올린 시각 */
  recalledAt?: number
}

export type EntryPatch = Partial<Pick<Entry, 'choice' | 'toned' | 'favorite'>>

/** 카드가 지금 보여 줄 문장. 고르기 전이면 첫 문장이다. */
export function sentenceOf({ drafts, toned, choice }: Card): string {
  const { tone, index } = choice ?? { tone: 'normal', index: 0 }
  return (tone === 'normal' ? undefined : toned?.[index]?.[tone]) ?? drafts[index] ?? drafts[0]
}

interface Schema extends DBSchema {
  entries: { key: number; value: Omit<Entry, 'id'> & { id?: number } }
}

let opened: Promise<IDBPDatabase<Schema>> | undefined
const db = () =>
  (opened ??= openDB<Schema>('tone-sentence', 1, {
    upgrade: (d) => void d.createObjectStore('entries', { keyPath: 'id', autoIncrement: true }),
  }))

export async function addEntry(
  { text, ...tags }: ConvertInput & Pick<Card, 'meaning' | 'choice'>,
  drafts: string[],
  now = Date.now(),
): Promise<Entry> {
  const entry = { input: text, ...tags, drafts, favorite: false, createdAt: now }
  return { ...entry, id: await (await db()).add('entries', entry) }
}

/** 말투마다 문장을 따로 저장하던 예전 기록을 지금 모양으로 읽는다. */
function modernize(entry: Entry & { sentences?: Record<ToneKey, string | string[]> }): Entry {
  const { sentences, ...rest } = entry
  if (!sentences) return entry
  const [soft, normal, firm] = [sentences.soft, sentences.normal, sentences.firm].map((s) => [s].flat())
  const toned: Record<number, Toned> = {}
  normal.forEach((_, i) => {
    if (soft[i] && firm[i]) toned[i] = { soft: soft[i], firm: firm[i] }
  })
  return { ...rest, drafts: normal, toned }
}

export async function listEntries(): Promise<Entry[]> {
  const entries = (await (await db()).getAll('entries')) as Entry[]
  return entries.map(modernize).reverse()
}

export async function updateEntry(id: number, patch: EntryPatch): Promise<void> {
  const tx = (await db()).transaction('entries', 'readwrite')
  const entry = await tx.store.get(id)
  if (entry) await tx.store.put({ ...entry, ...patch })
  await tx.done
}

const DAY = 86_400_000
/** 잘 떠올릴수록 다시 나오는 간격이 길어진다. */
const REVIEW_DAYS = [1, 3, 7, 14, 30]

/** 처음으로 잘 떠올린 시각. 따로 남기지 않던 예전 기록은 다음 복습 날짜에서 거꾸로 셈한다. */
export function recalledAt({ recalledAt, level, reviewAt }: Pick<Entry, 'recalledAt' | 'level' | 'reviewAt'>): number | undefined {
  return recalledAt ?? (level && reviewAt ? reviewAt - REVIEW_DAYS[level - 1] * DAY : undefined)
}

export async function gradeEntry(id: number, remembered: boolean, now = Date.now()): Promise<void> {
  const tx = (await db()).transaction('entries', 'readwrite')
  const entry = await tx.store.get(id)
  if (entry) {
    const level = remembered ? Math.min((entry.level ?? 0) + 1, REVIEW_DAYS.length) : 0
    await tx.store.put({
      ...entry,
      level,
      reviewAt: remembered ? now + REVIEW_DAYS[level - 1] * DAY : now,
      recalledAt: recalledAt(entry) ?? (remembered ? now : undefined),
    })
  }
  await tx.done
}

/** 지금 복습할 카드. 오래된 상황부터 나온다. */
export function dueEntries(entries: Entry[], now = Date.now()): Entry[] {
  return entries.filter((e) => (e.reviewAt ?? 0) <= now).sort((a, b) => a.createdAt - b.createdAt || a.id - b.id)
}

export async function removeEntry(id: number): Promise<void> {
  await (await db()).delete('entries', id)
}

export async function clearEntries(): Promise<void> {
  await (await db()).clear('entries')
}
