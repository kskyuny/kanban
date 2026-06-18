# TASKS — Kanban Board

**버전:** 2.0  
**작성일:** 2026-06-18  
**최종 수정:** 2026-06-18

---

## 범례

| 상태 | 의미 |
|------|------|
| ✅ Done | 완료 |
| 🔵 In-Progress | 진행 중 |
| ⬜ To-Do | 예정 |
| 🙋 사용자 | 사용자가 직접 처리 |
| 🤖 Claude | Claude가 처리 |

---

## Phase 1 — MVP (v1.0) ✅

### 1-1. 프로젝트 셋업
- [x] ✅ 🤖 `index.html` 파일 생성
- [x] ✅ 🤖 `style.css` 파일 생성
- [x] ✅ 🤖 `script.js` 파일 생성
- [x] ✅ 🤖 HTML/CSS/JS 파일 분리 구조 확립

### 1-2. 레이아웃 구현
- [x] ✅ 🤖 헤더, 보드, To-Do/In-Progress/Done 컬럼 구현
- [x] ✅ 🤖 컬럼별 카드 수 뱃지 구현

### 1-3. 드래그앤드롭 구현
- [x] ✅ 🤖 HTML5 Drag API 기반 마우스 드래그앤드롭
- [x] ✅ 🤖 `getCardAfterElement()` (Y좌표 기반 삽입 위치 계산)
- [x] ✅ 🤖 드롭 플레이스홀더, 컬럼 하이라이트

### 1-4. 카드 추가/삭제
- [x] ✅ 🤖 모달 팝업 카드 추가 (Enter/Escape 단축키 지원)
- [x] ✅ 🤖 ✕ 버튼 카드 삭제

### 1-5. 설계 문서
- [x] ✅ 🤖 `plan.md`, `docs/PRD.md`, `docs/TRD.md`, `docs/UserFlow.md`
- [x] ✅ 🤖 `docs/Database.md`, `docs/Design.md`, `docs/DesignSystem.md`, `docs/TASKS.md`
- [x] ✅ 🤖 `docs/DatabaseDesign.md`

---

## Phase 2 — LocalStorage + 모바일 (v1.2) ✅

### 2-1. LocalStorage 영속화
- [x] ✅ 🤖 `saveToStorage()` / `loadFromStorage()` 구현
- [x] ✅ 🤖 카드 추가/삭제/이동 시 자동 저장

### 2-2. 반응형 레이아웃 (모바일 우선)
- [x] ✅ 🤖 모바일 컬럼 세로 스택 / 데스크탑 가로 3열
- [x] ✅ 🤖 헤더 sticky, 모달 하단 시트(모바일) / 중앙 팝업(데스크탑)
- [x] ✅ 🤖 터치 타겟 44px+ 확보, 삭제 버튼 모바일 항상 표시

### 2-3. 터치 드래그앤드롭
- [x] ✅ 🤖 `touchstart/touchmove/touchend` 기반 구현
- [x] ✅ 🤖 Ghost 엘리먼트, `elementFromPoint()` 드롭 감지

---

## Phase 3 — Supabase 인증 + GitHub Pages 배포 (v2.0) 🔵

### 3-1. GitHub Pages 배포 🤖
- [x] ✅ 🤖 `.github/workflows/deploy-kskyuny-kanban.yml` 생성
  - `src/exercise/kskyuny/day03/kanban/` → gh-pages `kskyuny/kanban/`
  - main 브랜치 push 시 자동 트리거 + workflow_dispatch

### 3-2. Supabase 프로젝트 및 외부 서비스 설정 🙋
- [ ] ⬜ 🙋 Supabase 프로젝트 생성 → Project URL, anon key 확보
- [ ] ⬜ 🙋 Google Cloud Console에서 OAuth 앱 생성 → Client ID/Secret
- [ ] ⬜ 🙋 GitHub Developer Settings에서 OAuth App 생성 → Client ID/Secret
- [ ] ⬜ 🙋 Supabase > Providers에서 Google, GitHub 활성화 및 인증 정보 입력
- [ ] ⬜ 🙋 Supabase > URL Configuration에서 Redirect URL 등록
- [ ] ⬜ 🙋 Supabase SQL Editor에서 `user_boards` 테이블 생성 SQL 실행
- [ ] ⬜ 🙋 `config.js`에 Project URL, anon key 입력
- [ ] ⬜ 🙋 GitHub Pages 활성화 (Settings > Pages > Source: gh-pages)

### 3-3. Supabase 인증 구현 🤖
- [x] ✅ 🤖 `config.js` 생성 (Supabase 연결 정보 템플릿)
- [x] ✅ 🤖 `auth.js` 생성:
  - Google / GitHub OAuth 로그인
  - 이메일 로그인 / 회원가입
  - 로그아웃, 세션 상태 감지 (`onAuthStateChange`)
  - 인증 화면 ↔ 앱 전환
  - 탭 전환(로그인/회원가입), 오류 피드백

### 3-4. 인증 UI 🤖
- [x] ✅ 🤖 `index.html` — 인증 화면 + 앱 영역 분리
  - Google / GitHub 소셜 로그인 버튼
  - 이메일 로그인/회원가입 폼 (탭 전환)
  - 헤더 사용자 이메일 + 로그아웃 버튼
- [x] ✅ 🤖 `style.css` — 인증 화면 스타일 (다크 그라디언트 배경, 카드)

### 3-5. Supabase DB 연동 🤖
- [x] ✅ 🤖 `script.js` 수정:
  - `saveToStorage()` → Supabase `user_boards` upsert
  - `loadFromStorage()` → Supabase `user_boards` select
  - `initBoard()` async (auth.js에서 호출)
  - `clearBoard()` 추가

### 3-6. 설계 문서 업데이트 🤖
- [x] ✅ 🤖 `plan.md` — 담당자 구분, v2.0 반영
- [x] ✅ 🤖 `docs/TASKS.md` (본 파일)
- [x] ✅ 🤖 `docs/PRD.md`
- [x] ✅ 🤖 `docs/TRD.md`
- [x] ✅ 🤖 `docs/UserFlow.md`
- [x] ✅ 🤖 `docs/Design.md`
- [x] ✅ 🤖 `docs/DesignSystem.md`
- [x] ✅ 🤖 `docs/Database.md`

---

## Phase 4 — 카드 편집 (v3.0) ⬜

- [ ] ⬜ 🤖 카드 더블클릭 시 인라인 편집
- [ ] ⬜ 🤖 편집 완료/취소 처리 + Supabase DB 저장

---

## Phase 5 — 카드 메타데이터 (v3.1) ⬜

- [ ] ⬜ 🤖 우선순위 (low/medium/high), 태그, 마감일
- [ ] ⬜ 🤖 Supabase 스키마 확장 (cards 테이블 또는 JSONB 필드 추가)

---

## Phase 6 — 컬럼 관리 (v4.0) ⬜

- [ ] ⬜ 🤖 컬럼 추가/삭제/이름 변경
- [ ] ⬜ 🙋 Supabase 스키마 업데이트

---

## Phase 7 — 실시간 협업 (v5.0) ⬜

- [ ] ⬜ 🤖 Supabase Realtime 구독으로 다중 사용자 실시간 동기화
- [ ] ⬜ 🙋 Supabase Realtime 활성화 (Dashboard 설정)
