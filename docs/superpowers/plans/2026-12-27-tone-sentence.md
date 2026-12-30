# 말투 문장 변환 웹 구현 계획

**Goal:** 입력 1번에 Gemini 1회 호출로 3가지 말투 문장을 받아 슬라이드로 전환하는 웹.
**Architecture:** React 화면과 Worker `/api/convert`를 Vite 프로젝트 하나로 묶는다. Worker만 Gemini 키를 안다. 기록은 브라우저 IndexedDB에 둔다.
**Tech Stack:** React, Vite, TypeScript, Cloudflare Workers, idb, Vitest
**Spec:** ../specs/2026-12-27-tone-sentence-design.md

## 공통 제약
- 모델 `gemini-3.5-flash-lite`, Interactions API, `store: false`, 입력 최대 300자
- 말투 순서: soft(부드럽게), normal(보통), firm(딱딱하게)
- 커밋은 사용자가 요청할 때만 한다.

## Review Focus
- 한글 조합 중 Enter: 전송되지 않아야 한다.
- 오류 후: 입력 내용이 남아야 한다.
- Gemini가 문장을 빠뜨리거나 JSON이 아닌 응답을 줄 때: 빈 카드 대신 안내 문구
- IndexedDB를 못 쓰는 브라우저: 변환은 계속 되어야 한다.
- 연속 클릭: 호출은 한 번만 나가야 한다.

## 작업
- [x] 1. Worker: `convert(text, apiKey, fetchFn): Promise<Sentences>`, 실패 시 `ConvertError(code)`. 테스트 `tests/worker.test.ts`
- [x] 2. 저장: `addEntry`, `listEntries`, `setFavorite`, `removeEntry`, `clearEntries`, `loadTone`, `saveTone`. 테스트 `tests/storage.test.ts`
- [x] 3. 화면: 입력창, 카드, 슬라이드, 복사, 저장, 기록. 테스트 `tests/App.test.tsx`
- [x] 4. 확인: 테스트, 타입 검사, 빌드, 실제 브라우저 확인
