import { createContext, useContext } from 'react'
import { LANGUAGES, type ErrorCode, type Language, type Recipient, type Situation, type ToneKey } from '../shared/types'
import type { Card } from './storage'

/** 언어를 고를 때 보이는 이름. 그 언어를 쓰는 사람이 알아볼 수 있게 적는다. */
export const NATIVE_NAMES: Record<Language, string> = { 한국어: '한국어', 영어: 'English', 일본어: '日本語', 중국어: '中文' }

export type MicError = 'denied' | 'missing' | 'silent' | 'failed'
export type Stage = 'fresh' | 'growing' | 'familiar' | 'mine'

interface Messages {
  /** 날짜 표시와 받아쓰기에 쓰는 언어 코드 */
  locale: string
  brand: string
  title: string
  description: string
  language: string
  menu: string
  homeView: string
  lookView: string
  byDate: string
  left: (n: number) => string
  storageNotice: string
  heroStart: string
  heroEnd: string
  lead: string
  modesLabel: string
  modes: Record<'polish' | 'find', string>
  findPlaceholder: string
  findMore: string
  findCasesTitle: string
  findSamples: string[]
  findIntro: string
  searching: string
  right: string
  wrong: string
  searchMore: string
  notThese: (words: string) => string
  noneMatch: string
  askOther: string
  foundWord: string
  useWord: string
  findNew: string
  retry: string
  casesTitle: string
  cases: Record<'거절' | '부탁' | '감사' | '의견 전달', string>
  past: string
  pastDue: (n: number) => string
  pastLead: string
  toWhom: string
  situation: string
  recipients: Record<Recipient, string>
  situations: Record<Situation, string>
  samples: Record<Situation, string>
  inputLabel: string
  placeholder: string
  listening: string
  speak: string
  stopSpeaking: string
  send: string
  making: string
  example: string
  exampleCard: Card
  original: string
  result: string
  pick: string
  otherDrafts: string
  tone: string
  tones: Record<ToneKey, string>
  changingTone: string
  copy: string
  copied: string
  copyFailed: string
  save: string
  saved: string
  errors: Record<ErrorCode, string>
  micErrors: Record<MicError, string>
  today: string
  yesterday: string
  dayAndDate: (day: string, date: string) => string
  empty: string
  start: string
  due: (n: number) => string
  noDue: string
  practice: string
  all: string
  onlySaved: string
  clear: string
  confirmClear: string
  savedEmpty: string
  keptTag: string
  again: string
  remove: string
  growth: string
  growthLead: (made: number, recalled: number) => string
  made: string
  recalled: string
  count: (n: number) => string
  chartLabel: (from: string, made: [number, number], recalled: [number, number]) => string
  stagesTitle: string
  stages: Record<Stage, string>
  numbers: string
  date: string
  toList: string
  practiceTitle: string
  dueTitle: string
  practiceDone: string
  doneTitle: string
  otherSituation: string
  question: string
  meant: (day: string) => string
  myAnswer: string
  noAnswer: string
  answerLabel: string
  answerPlaceholder: string
  check: string
  dontKnow: string
  notYet: string
  remembered: string
  hint: string
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

const MESSAGES: Record<Language, Messages> = {
  한국어: {
    locale: 'ko-KR',
    brand: '말결',
    title: '말결 - 마음속 말을 꺼내보세요',
    description: '떠오르는 단어만 적으면 바로 쓸 수 있는 문장으로 바꿔 드립니다.',
    language: '언어',
    menu: '메뉴',
    homeView: '처음 화면',
    lookView: '표현 돌아보기',
    byDate: '날짜별 대화',
    left: (n) => `${n}개 남음`,
    storageNotice: '이 브라우저에서는 기록을 저장할 수 없어요. 문장 만들기는 그대로 쓸 수 있어요.',
    heroStart: '마음속 말을 ',
    heroEnd: '꺼내보세요.',
    lead: '말결이 전하고 싶은 마음을 함께 찾아드릴게요.',
    modesLabel: '기능',
    modes: { polish: '표현 다듬기', find: '단어·생각 찾기' },
    findPlaceholder: '떠오르는 뜻이나 상황',
    findMore: '더 떠오르는 것을 적어 주세요',
    findCasesTitle: '이렇게 물어보세요',
    findSamples: ['겉모습만 보고 사람을 판단하는 걸 뭐라고 하지?', '싫지는 않은데 그렇다고 좋지도 않은 감정을 뭐라고 하지?', '전기 꽂는 구멍이 여러 개 있는 거', '친구한테 서운한데 왜 그런지 모르겠어'],
    findIntro: '어떤 말이 떠오르지 않으세요? 뜻, 상황, 느낌처럼 기억나는 것만 알려 주시면 함께 찾아볼게요.',
    searching: '함께 찾고 있어요',
    right: '이 말이 맞아요',
    wrong: '다른 의미예요',
    searchMore: '다른 말 더 찾기',
    notThese: (words) => `${words} 말고 다른 의미예요.`,
    noneMatch: '모두 다른 의미예요.',
    askOther: '잘 모르겠어요. 다른 질문을 해주세요.',
    foundWord: '찾은 말',
    useWord: '이 말로 문장 만들기',
    findNew: '새로 찾기',
    retry: '다시 시도',
    casesTitle: '이런 상황에서 사용해 보세요',
    cases: { 거절: '거절하고 싶을 때', 부탁: '부탁하고 싶을 때', 감사: '고마운 마음을 전할 때', '의견 전달': '의견을 전달할 때' },
    past: '지난 표현 돌아보기',
    pastDue: (n) => `다시 떠올려 볼 표현이 ${n}개 있어요.`,
    pastLead: '저장한 표현을 다시 확인하고 연습해 보세요.',
    toWhom: '누구에게',
    situation: '상황',
    recipients: { 친구: '친구', 직장: '직장', 가족: '가족', 선배: '선배' },
    situations: { 거절: '거절', 부탁: '부탁', 사과: '사과', '의견 전달': '의견 전달', 감사: '감사' },
    samples: {
      거절: '거절하고 싶은데 어떻게 말해야 돼?',
      부탁: '자료를 조금 빨리 달라고 하고 싶어',
      사과: '늦어서 미안하다고 하고 싶어',
      '의견 전달': '회의를 짧게 하자고 말하고 싶어',
      감사: '이사 도와줘서 고맙다고 하고 싶어',
    },
    inputLabel: '떠오르는 단어나 문장',
    placeholder: '어떤 말을 하고 싶으신가요?',
    listening: '듣고 있어요. 편하게 말해 보세요.',
    speak: '말로 입력하기',
    stopSpeaking: '듣기 멈추기',
    send: '보내기',
    making: '문장을 만들고 있어요',
    example: '예시',
    exampleCard: {
      recipient: '직장',
      situation: '거절',
      drafts: ['죄송하지만 이번 일은 맡기 어렵습니다.', '이번 일은 제가 하기 어려울 것 같습니다.', '말씀하신 일은 제가 도와드리기 어렵습니다.'],
      toned: {
        0: { soft: '죄송해요, 이번 일은 제가 맡기 어려울 것 같아요.', firm: '이번 일은 맡지 않겠습니다.' },
        1: { soft: '아쉽지만 이번 일은 제가 하기 조금 어려울 것 같아요.', firm: '이번 일은 제가 할 수 없습니다.' },
        2: { soft: '도와드리고 싶은데, 말씀하신 일은 제가 하기 어려울 것 같아요.', firm: '말씀하신 일은 도와드릴 수 없습니다.' },
      },
    },
    original: '원래 문장',
    result: '바꾼 문장',
    pick: '마음에 드는 문장을 골라 주세요',
    otherDrafts: '다른 문장으로 보기',
    tone: '말투',
    tones: { soft: '부드럽게', normal: '보통', firm: '단호하게' },
    changingTone: '말투를 바꾸고 있어요',
    copy: '복사',
    copied: '복사됨',
    copyFailed: '복사 실패',
    save: '저장',
    saved: '저장됨',
    errors: {
      empty: '하고 싶은 말을 먼저 적어 주세요.',
      too_long: '300자까지 쓸 수 있어요. 조금만 줄여 주세요.',
      quota: '지금은 무료 한도를 다 썼어요. 잠시 뒤나 내일 다시 시도해 주세요.',
      region: '서버가 연결된 지역에서 Gemini를 쓸 수 없어요. 잠시 뒤 다시 시도해 주세요.',
      key: 'Gemini API 키가 없거나 올바르지 않아요. 키 설정을 확인해 주세요.',
      too_fast: '짧은 시간에 여러 번 보냈어요. 1분 뒤에 다시 시도해 주세요.',
      busy: 'AI 서버가 응답하지 않아요. 잠시 뒤 다시 시도해 주세요.',
      bad_response: '문장을 제대로 받지 못했어요. 다시 시도해 주세요.',
      offline: '서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.',
      unknown: '문장을 만들지 못했어요. 다시 시도해 주세요.',
    },
    micErrors: {
      denied: '마이크를 쓸 수 없어요. 브라우저 설정에서 마이크를 허용해 주세요.',
      missing: '마이크를 찾지 못했어요. 연결을 확인해 주세요.',
      silent: '말소리를 듣지 못했어요. 마이크를 누르고 다시 말해 주세요.',
      failed: '말을 글자로 바꾸지 못했어요. 인터넷 연결을 확인하거나 직접 입력해 주세요.',
    },
    today: '오늘',
    yesterday: '어제',
    dayAndDate: (day, date) => `${day}, ${date}`,
    empty: '아직 돌아볼 대화가 없어요. 문장을 만들면 날짜별로 여기에 모여요.',
    start: '문장 만들러 가기',
    due: (n) => `다시 떠올려 볼 표현이 ${n}개 있어요. 상황을 골라 직접 써 보세요.`,
    noDue: '오늘 떠올릴 표현을 다 돌아봤어요. 며칠 뒤에 다시 알려 드릴게요.',
    practice: '떠올려 보기',
    all: '모든 대화',
    onlySaved: '저장한 문장',
    clear: '전체 삭제',
    confirmClear: '저장한 문장까지 모든 기록을 지울까요?',
    savedEmpty: '카드에서 저장을 누르면 여기에 모여요.',
    keptTag: '저장함',
    again: '다시 떠올리기',
    remove: '이 대화 삭제',
    growth: '성장 기록',
    growthLead: (made, recalled) =>
      recalled
        ? `모은 표현 ${made}개 가운데 ${recalled}개를 스스로 떠올렸어요.`
        : `표현 ${made}개를 모았어요. 떠올려 보기를 하면 두 번째 선이 자라기 시작해요.`,
    made: '모은 표현',
    recalled: '떠올린 표현',
    count: (n) => `${n}개`,
    chartLabel: (from, made, recalled) =>
      `${from}부터 오늘까지 모은 표현은 ${made[0]}개에서 ${made[1]}개, 떠올린 표현은 ${recalled[0]}개에서 ${recalled[1]}개가 됐어요.`,
    stagesTitle: '표현이 익숙해지는 단계',
    stages: { fresh: '새 표현', growing: '떠오르는 표현', familiar: '익숙한 표현', mine: '내 표현' },
    numbers: '날짜별 숫자 보기',
    date: '날짜',
    toList: '목록으로',
    practiceTitle: '어떤 말을 다시 떠올려 볼까요?',
    dueTitle: '다시 떠올릴 표현',
    practiceDone: '오늘 떠올릴 표현을 다 돌아봤어요. 더 해 보고 싶으면 아래에서 골라 주세요.',
    doneTitle: '잘 떠올린 표현',
    otherSituation: '다른 상황 고르기',
    question: '그때로 돌아가면 뭐라고 말할까요?',
    meant: (day) => `${day} 하려던 말`,
    myAnswer: '다시 써 본 문장',
    noAnswer: '이번에는 떠오르지 않았어요.',
    answerLabel: '다시 말해 보기',
    answerPlaceholder: '떠오르는 대로 써 보세요',
    check: '확인하기',
    dontKnow: '모르겠어요',
    notYet: '다음에 다시',
    remembered: '잘 떠올랐어요',
    hint: '써 보고 확인하면 또렷해져요',
  },
  영어: {
    locale: 'en-US',
    brand: 'Malgyeol',
    title: 'Malgyeol - Find the right words',
    description: 'Jot down a few words and get a sentence you can use right away.',
    language: 'Language',
    menu: 'Menu',
    homeView: 'Home',
    lookView: 'Look back',
    byDate: 'By date',
    left: (n) => `${n} left`,
    storageNotice: "This browser can't save your history. You can still create sentences.",
    heroStart: "Say what's ",
    heroEnd: 'on your mind.',
    lead: "We'll help you find what you want to say.",
    modesLabel: 'Feature',
    modes: { polish: 'Polish wording', find: 'Find a word' },
    findPlaceholder: 'Describe the meaning or situation',
    findMore: 'Add anything else you remember',
    findCasesTitle: 'Ask like this',
    findSamples: ["What's it called when you judge someone by their looks?", 'The thing you use to open wine', "What's the feeling when you don't dislike something but don't like it either?", "I'm upset with a friend but not sure why"],
    findIntro: "What can't you put your finger on? Tell me the meaning, the situation or the feeling, and we'll find it together.",
    searching: 'Looking for it',
    right: "That's it",
    wrong: 'Not that meaning',
    searchMore: 'Find other words',
    notThese: (words) => `Not ${words}. I mean something else.`,
    noneMatch: 'None of these are what I mean.',
    askOther: "I'm not sure. Ask me something else.",
    foundWord: 'Found it',
    useWord: 'Make a sentence with it',
    findNew: 'New search',
    retry: 'Try again',
    casesTitle: 'Try it when you want to',
    cases: { 거절: 'Say no', 부탁: 'Ask for something', 감사: 'Say thank you', '의견 전달': 'Share your opinion' },
    past: 'Look back at past phrases',
    pastDue: (n) => `${plural(n, 'phrase')} to recall.`,
    pastLead: 'Review what you saved and practice it.',
    toWhom: 'To',
    situation: 'For',
    recipients: { 친구: 'Friend', 직장: 'Work', 가족: 'Family', 선배: 'Mentor' },
    situations: { 거절: 'Saying no', 부탁: 'Request', 사과: 'Apology', '의견 전달': 'Opinion', 감사: 'Thanks' },
    samples: {
      거절: 'How do I say no to this?',
      부탁: 'need the files a bit sooner',
      사과: 'sorry I was late',
      '의견 전달': "let's keep the meeting short",
      감사: 'thanks for helping me move',
    },
    inputLabel: 'Words or a rough sentence',
    placeholder: 'What do you want to say?',
    listening: 'Listening. Take your time.',
    speak: 'Speak instead of typing',
    stopSpeaking: 'Stop listening',
    send: 'Send',
    making: 'Writing your sentences',
    example: 'Example',
    exampleCard: {
      language: '영어',
      recipient: '직장',
      situation: '거절',
      drafts: ["I'm sorry, but I can't take this on.", "I won't be able to do this one.", "Unfortunately, I can't help with this."],
      toned: {
        0: { soft: "I'm really sorry, but I don't think I can take this on.", firm: "I can't take this on." },
        1: { soft: "I'm afraid I might not be able to do this one.", firm: "I won't be doing this one." },
        2: { soft: "I wish I could help, but I don't think I can with this.", firm: "I can't help with this." },
      },
    },
    original: 'You wrote',
    result: 'Rewritten',
    pick: 'Pick the one you like',
    otherDrafts: 'See other options',
    tone: 'Tone',
    tones: { soft: 'Softer', normal: 'Neutral', firm: 'Firmer' },
    changingTone: 'Changing the tone',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: "Couldn't copy",
    save: 'Save',
    saved: 'Saved',
    errors: {
      empty: 'Write what you want to say first.',
      too_long: 'You can write up to 300 characters. Try making it a little shorter.',
      quota: "Today's free limit has been reached. Try again later or tomorrow.",
      region: "Gemini isn't available from the server's region. Try again in a moment.",
      key: 'The Gemini API key is missing or invalid. Check the key settings.',
      too_fast: 'Too many requests in a short time. Try again in a minute.',
      busy: "The AI server isn't responding. Try again in a moment.",
      bad_response: "The sentences didn't come through properly. Try again.",
      offline: "Couldn't reach the server. Check your internet connection.",
      unknown: "Couldn't create sentences. Try again.",
    },
    micErrors: {
      denied: "Can't use the microphone. Allow it in your browser settings.",
      missing: 'No microphone found. Check that it is connected.',
      silent: "Didn't hear anything. Press the microphone and try again.",
      failed: "Couldn't turn speech into text. Check your connection or type instead.",
    },
    today: 'Today',
    yesterday: 'Yesterday',
    dayAndDate: (day, date) => `${day}, ${date}`,
    empty: 'Nothing to look back on yet. Sentences you create will be collected here by date.',
    start: 'Create a sentence',
    due: (n) => `${plural(n, 'phrase')} to recall. Pick a situation and write it yourself.`,
    noDue: "You've gone through everything for today. More will come back in a few days.",
    practice: 'Practice',
    all: 'All',
    onlySaved: 'Saved only',
    clear: 'Delete all',
    confirmClear: 'Delete your entire history, including saved sentences?',
    savedEmpty: 'Press Save on a card to collect it here.',
    keptTag: 'Saved',
    again: 'Practice this',
    remove: 'Delete this',
    growth: 'Your progress',
    growthLead: (made, recalled) =>
      recalled
        ? `You recalled ${recalled} of ${plural(made, 'phrase')} on your own.`
        : `You've collected ${plural(made, 'phrase')}. Practice to start growing the second line.`,
    made: 'Collected',
    recalled: 'Recalled',
    count: (n) => `${n}`,
    chartLabel: (from, made, recalled) =>
      `From ${from} to today, collected phrases went from ${made[0]} to ${made[1]} and recalled phrases from ${recalled[0]} to ${recalled[1]}.`,
    stagesTitle: 'How well you know them',
    stages: { fresh: 'New', growing: 'Coming to mind', familiar: 'Familiar', mine: 'Yours' },
    numbers: 'See numbers by date',
    date: 'Date',
    toList: 'Back to list',
    practiceTitle: 'Which one do you want to recall?',
    dueTitle: 'To recall',
    practiceDone: "You've gone through everything for today. Pick one below if you want more.",
    doneTitle: 'Recalled',
    otherSituation: 'Pick another',
    question: 'What would you say this time?',
    meant: (day) => `What you wanted to say, ${day}`,
    myAnswer: 'Your answer',
    noAnswer: "It didn't come to mind this time.",
    answerLabel: 'Say it again',
    answerPlaceholder: 'Write whatever comes to mind',
    check: 'Check',
    dontKnow: "I don't know",
    notYet: 'Try again later',
    remembered: 'I remembered',
    hint: 'Write your answer to reveal it',
  },
  일본어: {
    locale: 'ja-JP',
    brand: 'Malgyeol',
    title: 'Malgyeol - 言いたいことをうまく伝える',
    description: '思い浮かんだ言葉を書くだけで、そのまま使える文にします。',
    language: '言語',
    menu: 'メニュー',
    homeView: 'ホーム',
    lookView: '表現を振り返る',
    byDate: '日付別の会話',
    left: (n) => `残り${n}件`,
    storageNotice: 'このブラウザーでは履歴を保存できません。文の作成はそのまま使えます。',
    heroStart: '心の中の言葉を、',
    heroEnd: '声にしてみましょう。',
    lead: '伝えたい気持ちを一緒に見つけます。',
    modesLabel: '機能',
    modes: { polish: '表現を整える', find: '言葉・考えを探す' },
    findPlaceholder: '意味や状況を書いてください',
    findMore: 'ほかに思い出せることを書いてください',
    findCasesTitle: 'こんなふうに聞いてください',
    findSamples: ['見た目だけで人を判断することを何と言う？', '電源の差し込み口がたくさんあるもの', '嫌いじゃないけど、好きでもない気持ちを何と言う？', '友達にモヤモヤするけど理由がわからない'],
    findIntro: 'どんな言葉が出てきませんか？意味や状況、感じなど、思い出せることだけ教えてください。一緒に探します。',
    searching: '一緒に探しています',
    right: 'この言葉です',
    wrong: '違う意味です',
    searchMore: 'ほかの言葉を探す',
    notThese: (words) => `${words}ではなく、違う意味です。`,
    noneMatch: 'どれも違う意味です。',
    askOther: 'よくわかりません。別の質問をしてください。',
    foundWord: '見つけた言葉',
    useWord: 'この言葉で文を作る',
    findNew: '新しく探す',
    retry: 'もう一度試す',
    casesTitle: 'こんなときに使えます',
    cases: { 거절: '断りたいとき', 부탁: 'お願いしたいとき', 감사: '感謝を伝えたいとき', '의견 전달': '意見を伝えたいとき' },
    past: 'これまでの表現を振り返る',
    pastDue: (n) => `もう一度思い出したい表現が${n}件あります。`,
    pastLead: '保存した表現を見直して練習できます。',
    toWhom: '相手',
    situation: '場面',
    recipients: { 친구: '友達', 직장: '職場', 가족: '家族', 선배: '先輩' },
    situations: { 거절: '断る', 부탁: 'お願い', 사과: '謝る', '의견 전달': '意見', 감사: '感謝' },
    samples: {
      거절: '断りたいけど、どう言えばいい？',
      부탁: '資料を少し早めにほしい',
      사과: '遅れてごめんと言いたい',
      '의견 전달': '会議を短くしようと言いたい',
      감사: '引っ越しを手伝ってくれてありがとう',
    },
    inputLabel: '思い浮かんだ言葉や文',
    placeholder: 'どんなことを伝えたいですか？',
    listening: '聞いています。ゆっくり話してください。',
    speak: '音声で入力',
    stopSpeaking: '音声入力を止める',
    send: '送信',
    making: '文を作っています',
    example: '例',
    exampleCard: {
      language: '일본어',
      recipient: '직장',
      situation: '거절',
      drafts: ['申し訳ありませんが、今回はお引き受けできません。', '今回の件は、私には難しいです。', 'せっかくですが、今回は見送らせてください。'],
      toned: {
        0: { soft: '大変申し訳ないのですが、今回はお引き受けするのが難しそうです。', firm: '今回はお引き受けしません。' },
        1: { soft: '今回の件は、私には少し難しいかもしれません。', firm: '今回の件は、私にはできません。' },
        2: { soft: 'せっかくお声がけいただいたのですが、今回は見送らせていただけると助かります。', firm: '今回はお断りします。' },
      },
    },
    original: '元の文',
    result: '変換した文',
    pick: '気に入った文を選んでください',
    otherDrafts: 'ほかの文を見る',
    tone: '口調',
    tones: { soft: 'やわらかく', normal: 'ふつう', firm: 'きっぱり' },
    changingTone: '口調を変えています',
    copy: 'コピー',
    copied: 'コピーしました',
    copyFailed: 'コピーできません',
    save: '保存',
    saved: '保存済み',
    errors: {
      empty: '伝えたいことを先に書いてください。',
      too_long: '300文字まで書けます。少し短くしてください。',
      quota: '無料の利用上限に達しました。しばらくしてから、または明日もう一度お試しください。',
      region: 'サーバーの接続地域ではGeminiを利用できません。しばらくしてからもう一度お試しください。',
      key: 'Gemini APIキーがないか、正しくありません。キーの設定を確認してください。',
      too_fast: '短い時間に何度も送信されました。1分後にもう一度お試しください。',
      busy: 'AIサーバーが応答していません。しばらくしてからもう一度お試しください。',
      bad_response: '文を正しく受け取れませんでした。もう一度お試しください。',
      offline: 'サーバーに接続できませんでした。インターネット接続を確認してください。',
      unknown: '文を作れませんでした。もう一度お試しください。',
    },
    micErrors: {
      denied: 'マイクを使えません。ブラウザーの設定でマイクを許可してください。',
      missing: 'マイクが見つかりません。接続を確認してください。',
      silent: '声を聞き取れませんでした。マイクを押してもう一度話してください。',
      failed: '音声を文字にできませんでした。接続を確認するか、直接入力してください。',
    },
    today: '今日',
    yesterday: '昨日',
    dayAndDate: (day, date) => `${day}、${date}`,
    empty: 'まだ振り返る会話がありません。文を作ると、日付ごとにここに集まります。',
    start: '文を作る',
    due: (n) => `もう一度思い出したい表現が${n}件あります。場面を選んで、自分で書いてみましょう。`,
    noDue: '今日思い出す表現はすべて終わりました。数日後にまたお知らせします。',
    practice: '思い出してみる',
    all: 'すべての会話',
    onlySaved: '保存した文',
    clear: 'すべて削除',
    confirmClear: '保存した文も含めて、すべての履歴を削除しますか？',
    savedEmpty: 'カードの「保存」を押すと、ここに集まります。',
    keptTag: '保存',
    again: 'もう一度思い出す',
    remove: 'この会話を削除',
    growth: '成長の記録',
    growthLead: (made, recalled) =>
      recalled
        ? `集めた表現${made}件のうち、${recalled}件を自分で思い出せました。`
        : `表現を${made}件集めました。「思い出してみる」を使うと、2本目の線が伸び始めます。`,
    made: '集めた表現',
    recalled: '思い出した表現',
    count: (n) => `${n}件`,
    chartLabel: (from, made, recalled) =>
      `${from}から今日までに、集めた表現は${made[0]}件から${made[1]}件、思い出した表現は${recalled[0]}件から${recalled[1]}件になりました。`,
    stagesTitle: '表現が身につく段階',
    stages: { fresh: '新しい', growing: '思い出せる', familiar: '慣れてきた', mine: '自分の言葉' },
    numbers: '日付ごとの数を見る',
    date: '日付',
    toList: '一覧へ',
    practiceTitle: 'どの言葉を思い出してみますか？',
    dueTitle: 'もう一度思い出す表現',
    practiceDone: '今日思い出す表現はすべて終わりました。続けたいときは下から選んでください。',
    doneTitle: '思い出せた表現',
    otherSituation: 'ほかの場面を選ぶ',
    question: 'あのときに戻ったら、何と言いますか？',
    meant: (day) => `${day}伝えたかったこと`,
    myAnswer: '自分で書いた文',
    noAnswer: '今回は思い出せませんでした。',
    answerLabel: 'もう一度言ってみる',
    answerPlaceholder: '思い浮かんだまま書いてください',
    check: '確認する',
    dontKnow: 'わかりません',
    notYet: 'また今度',
    remembered: '思い出せました',
    hint: '書いて確認すると、はっきり見えます',
  },
  중국어: {
    locale: 'zh-CN',
    brand: 'Malgyeol',
    title: 'Malgyeol - 把想说的话说得更好',
    description: '写下想到的几个词，就能得到可以直接用的句子。',
    language: '语言',
    menu: '菜单',
    homeView: '首页',
    lookView: '回顾表达',
    byDate: '按日期查看',
    left: (n) => `还有${n}条`,
    storageNotice: '此浏览器无法保存记录，但仍可以生成句子。',
    heroStart: '把心里的话',
    heroEnd: '说出来吧。',
    lead: '我们一起找到你想表达的心意。',
    modesLabel: '功能',
    modes: { polish: '润色表达', find: '找词·理思路' },
    findPlaceholder: '写下想到的意思或场景',
    findMore: '再写点想到的内容',
    findCasesTitle: '可以这样问',
    findSamples: ['只看外表就判断一个人，叫什么？', '有很多插孔、用来插电的东西', '不讨厌，但也说不上喜欢，这种感觉叫什么？', '对朋友有点不舒服，但不知道为什么'],
    findIntro: '想不起哪个词？告诉我意思、场景或感觉，我们一起找。',
    searching: '正在一起找',
    right: '就是这个',
    wrong: '不是这个意思',
    searchMore: '再找其他词',
    notThese: (words) => `不是${words}，是别的意思。`,
    noneMatch: '都不是我想说的意思。',
    askOther: '不太清楚，请换个问题。',
    foundWord: '找到了',
    useWord: '用这个词造句',
    findNew: '重新找',
    retry: '再试一次',
    casesTitle: '这些时候都能用',
    cases: { 거절: '想拒绝时', 부탁: '想请人帮忙时', 감사: '想表达感谢时', '의견 전달': '想提出意见时' },
    past: '回顾以前的表达',
    pastDue: (n) => `有${n}条表达可以再回想一下。`,
    pastLead: '重新看看保存的表达，练习一下。',
    toWhom: '对谁说',
    situation: '场景',
    recipients: { 친구: '朋友', 직장: '职场', 가족: '家人', 선배: '前辈' },
    situations: { 거절: '拒绝', 부탁: '请求', 사과: '道歉', '의견 전달': '提意见', 감사: '感谢' },
    samples: {
      거절: '想拒绝，该怎么说？',
      부탁: '想让对方早点发资料',
      사과: '想说迟到了很抱歉',
      '의견 전달': '想说会议开短一点',
      감사: '想谢谢朋友帮我搬家',
    },
    inputLabel: '想到的词或句子',
    placeholder: '你想说什么？',
    listening: '正在听，请慢慢说。',
    speak: '语音输入',
    stopSpeaking: '停止语音输入',
    send: '发送',
    making: '正在生成句子',
    example: '示例',
    exampleCard: {
      language: '중국어',
      recipient: '직장',
      situation: '거절',
      drafts: ['不好意思，这项工作我接不了。', '这次的工作我可能做不了。', '抱歉，这件事我帮不上忙。'],
      toned: {
        0: { soft: '真不好意思，这项工作我恐怕接不了。', firm: '这项工作我不接。' },
        1: { soft: '这次的工作我可能不太方便做呢。', firm: '这次的工作我做不了。' },
        2: { soft: '很想帮忙，不过这件事我恐怕帮不上。', firm: '这件事我不能帮忙。' },
      },
    },
    original: '原来的话',
    result: '改写后的句子',
    pick: '请选择喜欢的句子',
    otherDrafts: '看看其他句子',
    tone: '语气',
    tones: { soft: '温和', normal: '一般', firm: '坚定' },
    changingTone: '正在调整语气',
    copy: '复制',
    copied: '已复制',
    copyFailed: '复制失败',
    save: '保存',
    saved: '已保存',
    errors: {
      empty: '请先写下想说的话。',
      too_long: '最多可以写300个字，请稍微缩短一些。',
      quota: '免费额度已用完，请稍后或明天再试。',
      region: '服务器所在地区无法使用Gemini，请稍后再试。',
      key: 'Gemini API密钥缺失或不正确，请检查密钥设置。',
      too_fast: '短时间内发送次数过多，请1分钟后再试。',
      busy: 'AI服务器没有响应，请稍后再试。',
      bad_response: '没有正确收到句子，请再试一次。',
      offline: '无法连接服务器，请检查网络连接。',
      unknown: '没能生成句子，请再试一次。',
    },
    micErrors: {
      denied: '无法使用麦克风，请在浏览器设置中允许使用。',
      missing: '找不到麦克风，请检查连接。',
      silent: '没有听到声音，请按麦克风再说一次。',
      failed: '无法把语音转成文字，请检查网络或直接输入。',
    },
    today: '今天',
    yesterday: '昨天',
    dayAndDate: (day, date) => `${day}，${date}`,
    empty: '还没有可以回顾的对话。生成的句子会按日期收在这里。',
    start: '去生成句子',
    due: (n) => `有${n}条表达可以再回想一下。选择场景，自己写写看。`,
    noDue: '今天的表达都回想完了，过几天会再提醒你。',
    practice: '回想练习',
    all: '全部对话',
    onlySaved: '已保存的句子',
    clear: '全部删除',
    confirmClear: '要删除所有记录吗？保存的句子也会一起删除。',
    savedEmpty: '在卡片上点“保存”，就会收在这里。',
    keptTag: '已保存',
    again: '再回想一次',
    remove: '删除这条对话',
    growth: '成长记录',
    growthLead: (made, recalled) =>
      recalled
        ? `收集的${made}条表达中，有${recalled}条是你自己想起来的。`
        : `已收集${made}条表达。做回想练习后，第二条线就会开始上升。`,
    made: '收集的表达',
    recalled: '想起的表达',
    count: (n) => `${n}条`,
    chartLabel: (from, made, recalled) =>
      `从${from}到今天，收集的表达从${made[0]}条变为${made[1]}条，想起的表达从${recalled[0]}条变为${recalled[1]}条。`,
    stagesTitle: '表达的熟悉程度',
    stages: { fresh: '新表达', growing: '能想起来', familiar: '比较熟悉', mine: '已掌握' },
    numbers: '按日期查看数字',
    date: '日期',
    toList: '返回列表',
    practiceTitle: '想再回想哪句话？',
    dueTitle: '需要再回想的表达',
    practiceDone: '今天的表达都回想完了。想继续的话，请从下面选择。',
    doneTitle: '已想起的表达',
    otherSituation: '选择其他场景',
    question: '如果回到那时，你会怎么说？',
    meant: (day) => `${day}想说的话`,
    myAnswer: '自己写的句子',
    noAnswer: '这次没有想起来。',
    answerLabel: '再说一次',
    answerPlaceholder: '想到什么就写什么',
    check: '查看答案',
    dontKnow: '想不起来',
    notYet: '下次再来',
    remembered: '想起来了',
    hint: '写完再查看，就会变清晰',
  },
}

const STORED = 'language'
const LANGUAGE_LIST = Object.keys(LANGUAGES) as Language[]

/** 전에 고른 언어, 없으면 브라우저 언어. 지원하지 않는 언어면 영어로 보여 준다. */
export function firstLanguage(): Language {
  const find = (code: string | null) => LANGUAGE_LIST.find((l) => LANGUAGES[l].slice(0, 2) === code?.slice(0, 2).toLowerCase())
  try {
    const stored = find(localStorage.getItem(STORED))
    if (stored) return stored
  } catch {
    // 저장소를 막아 둔 브라우저에서는 브라우저 언어를 쓴다.
  }
  for (const code of navigator.languages) {
    const language = find(code)
    if (language) return language
  }
  return '영어'
}

export function rememberLanguage(language: Language) {
  try {
    localStorage.setItem(STORED, LANGUAGES[language])
  } catch {
    // 기억하지 못해도 이번에는 고른 언어로 쓸 수 있다.
  }
}

export const LanguageContext = createContext<Language>('한국어')

/** 지금 언어(language)와 그 언어의 화면 글(t) */
export function useLanguage() {
  const language = useContext(LanguageContext)
  return { language, t: MESSAGES[language] }
}

export const messagesOf = (language: Language): Messages => MESSAGES[language]
export type { Messages }
