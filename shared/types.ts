export const TONES = ['soft', 'normal', 'firm'] as const

export type ToneKey = (typeof TONES)[number]
/** 보내면 한 번에 받는 문장 수. 하나를 고르면 그 문장이 '보통' 말투가 된다. */
export const DRAFTS = 3

/** 고른 문장을 말투만 바꾼 것. 말투를 처음 바꿀 때 둘을 함께 받는다. */
export interface Toned {
  soft: string
  firm: string
}

export const RECIPIENTS = ['친구', '직장', '가족', '선배'] as const
export type Recipient = (typeof RECIPIENTS)[number]

export const SITUATIONS = ['거절', '부탁', '사과', '의견 전달', '감사'] as const
export type Situation = (typeof SITUATIONS)[number]

/** 문장을 만들 언어와 웹 표준 언어 코드 */
export const LANGUAGES = { 한국어: 'ko', 영어: 'en', 일본어: 'ja', 중국어: 'zh-CN' } as const
export type Language = keyof typeof LANGUAGES

/** 화면이 Worker로 보내는 내용. 태그는 고르지 않아도 된다. */
export interface ConvertInput {
  text: string
  recipient?: Recipient
  situation?: Situation
  /** 없으면 한국어 */
  language?: Language
}

export const MAX_INPUT = 300

/** 찾던 단어일 수 있는 말. 생각을 찾을 때는 생각을 정리한 한 문장이 word에 온다. */
export interface Candidate {
  word: string
  /** 뜻과 다른 후보와의 차이 */
  meaning: string
}

/** 단어·생각 찾기에서 AI가 한 번에 하는 말 */
export interface FindReply {
  message: string
  candidates: Candidate[]
  question: string
  options: string[]
}

export interface FindInput {
  turns: { role: 'user' | 'ai'; text: string }[]
  /** 사용자가 다른 의미라고 한 후보 */
  rejected: string[]
  language?: Language
}
export const MAX_AI_TURN = 800

export type ErrorCode =
  | 'empty'
  | 'too_long'
  | 'quota'
  | 'region'
  | 'key'
  | 'too_fast'
  | 'busy'
  | 'bad_response'
  | 'offline'
  | 'unknown'
