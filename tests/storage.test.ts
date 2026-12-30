import 'fake-indexeddb/auto'
import { beforeEach, expect, it } from 'vitest'
import { addEntry, clearEntries, dueEntries, gradeEntry, listEntries, removeEntry, sentenceOf, updateEntry } from '../src/storage'

const s = ['a', 'b', 'c']
beforeEach(async () => { await clearEntries(); localStorage.clear() })

it('기록을 최신순으로 돌려준다', async () => {
  await addEntry({ text: '하나' }, s)
  await addEntry({ text: '둘' }, s)
  expect((await listEntries()).map((e) => e.input)).toEqual(['둘', '하나'])
})
it('즐겨찾기와 삭제가 저장된다', async () => {
  const a = await addEntry({ text: '하나' }, s)
  const b = await addEntry({ text: '둘' }, s)
  await updateEntry(a.id, { favorite: true })
  await removeEntry(b.id)
  expect(await listEntries()).toMatchObject([{ input: '하나', favorite: true, drafts: s }])
})
it('잘 떠올리면 1일, 3일 뒤로 밀리고 틀리면 바로 다시 나온다', async () => {
  const day = 86_400_000
  const { id } = await addEntry({ text: '하나' }, s)
  const now = Date.now()
  expect(dueEntries(await listEntries(), now)).toHaveLength(1)
  await gradeEntry(id, true, now)
  expect(dueEntries(await listEntries(), now + day - 1)).toHaveLength(0)
  expect(dueEntries(await listEntries(), now + day)).toHaveLength(1)
  await gradeEntry(id, true, now)
  expect(dueEntries(await listEntries(), now + 3 * day - 1)).toHaveLength(0)
  await gradeEntry(id, false, now)
  expect(dueEntries(await listEntries(), now)).toMatchObject([{ level: 0 }])
})
it('말투마다 따로 저장하던 예전 기록도 읽는다', async () => {
  const { id } = await addEntry({ text: '예전' }, undefined as never)
  await updateEntry(id, { sentences: { soft: 'a', normal: 'b', firm: 'c' } } as never)
  const [old] = await listEntries()
  expect(old).toMatchObject({ drafts: ['b'], toned: { 0: { soft: 'a', firm: 'c' } } })
  expect(sentenceOf(old)).toBe('b')
  expect(sentenceOf({ ...old, choice: { tone: 'firm', index: 0 } })).toBe('c')
})
