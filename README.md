# 말결

떠오르는 단어나 대충 쓴 문장을 넣으면 부드럽게 / 보통 / 단호하게 세 가지 말투의 문장으로 바꿔 준다. 먼저 문장 3개 중 하나를 고르고, 말투를 처음 바꿀 때만 한 번 더 호출한다.

단어가 기억나지 않거나 생각이 정리되지 않을 때는 `단어·생각 찾기`에서 AI와 대화하며 찾는다. 한 번 주고받을 때마다 한 번 호출한다.

## 실행
1. https://aistudio.google.com/apikey 에서 Gemini API 키를 만든다.
2. `.dev.vars.example`을 `.dev.vars`로 복사하고 키를 넣는다.
3. `npm install` 후 `npm run dev`

## 배포
1. `npx wrangler login`
2. `npm run deploy`
3. `npx wrangler secret put GEMINI_API_KEY`

한 사람(IP)이 1분에 약 10번까지만 요청할 수 있다. `wrangler.jsonc`의 `ratelimits`에서 바꾼다.

## 확인
`npm test`, `npm run build`

화면 글은 `src/i18n.ts`에 언어별로 모여 있다(한국어, 영어, 일본어, 중국어 간체).

기록은 브라우저에만 저장되며, 브라우저 데이터를 지우면 사라진다.
