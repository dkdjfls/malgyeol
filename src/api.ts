import type { ConvertInput, ErrorCode, FindInput, FindReply, Toned } from '../shared/types'

/** 화면 언어로 보여 줄 수 있게 문구 대신 코드를 담는다. */
export class RequestError extends Error {
  constructor(public code: ErrorCode) {
    super(code)
  }
}

export const codeOf = (e: unknown): ErrorCode => (e instanceof RequestError ? e.code : 'unknown')

async function post<T>(path: string, input: ConvertInput | FindInput): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
  } catch {
    throw new RequestError('offline')
  }
  const body = await res.json().catch(() => null)
  if (!res.ok || !body) throw new RequestError(body?.error ?? 'unknown')
  return body
}

export const requestDrafts = (input: ConvertInput) => post<string[]>('/api/convert', input)
export const requestTones = (input: ConvertInput) => post<Toned>('/api/tone', input)
export const requestFind = (input: FindInput) => post<FindReply>('/api/find', input)
