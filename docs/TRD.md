# TRD — Technical Requirements Document
## Kanban Board

**버전:** 2.0  
**작성일:** 2026-06-18  
**최종 수정:** 2026-06-18  
**작성자:** kskyuny

---

## 1. 기술 스택

| 레이어 | 기술 | 비고 |
|--------|------|------|
| 마크업 | HTML5 | Drag and Drop API |
| 스타일 | CSS3 | Flexbox, Media Query, Transition |
| 로직 | Vanilla JS (ES6+) | 외부 프레임워크 없음 |
| 인증 | Supabase Auth | Google / GitHub OAuth, Email |
| DB | Supabase (PostgreSQL) | JSONB 컬럼으로 보드 상태 저장 |
| SDK | @supabase/supabase-js v2 | CDN 로드 |
| 배포 | GitHub Pages + GitHub Actions | gh-pages 브랜치 자동 배포 |

---

## 2. 파일 구조

```
kanban/
├── index.html           # 인증 화면 + 칸반보드 UI
├── style.css            # 인증 화면 + 보드 반응형 스타일
├── config.js            # Supabase URL·anon key (⚠️ 사용자 입력 필요)
├── auth.js              # Supabase 인증 로직, UI 전환
├── script.js            # 칸반보드 로직 + Supabase DB 연동
├── plan.md
└── docs/

.github/
└── workflows/
    └── deploy-kskyuny-kanban.yml
```

### 스크립트 로드 순서 (중요)

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="config.js"></script>   <!-- SUPABASE_URL, SUPABASE_ANON_KEY 정의 -->
<script src="auth.js"></script>     <!-- supabaseClient, currentUser 전역 노출 -->
<script src="script.js"></script>   <!-- initBoard(), clearBoard() 정의 -->
```

---

## 3. HTML 구조

```html
<body>
  <!-- 인증 화면 (미인증 시 표시) -->
  <div id="auth-screen">
    <div class="auth-card">
      <button id="btn-google">Google로 계속하기</button>
      <button id="btn-github">GitHub로 계속하기</button>
      <div class="auth-tabs"> ... </div>
      <form id="email-form"> ... </form>
      <div id="auth-feedback"> ... </div>
    </div>
  </div>

  <!-- 앱 (인증 후 표시) -->
  <div id="app" style="display:none">
    <header>
      <h1>Kanban Board</h1>
      <span id="user-email"></span>
      <button id="btn-signout">로그아웃</button>
    </header>
    <main class="board">
      <section class="column" id="todo">
        <div class="card-list" id="todo-list"></div>
      </section>
      ...
    </main>
    <div class="modal-overlay" id="modal-overlay"> ... </div>
  </div>
</body>
```

---

## 4. JavaScript 아키텍처

### 4.1 전역 상태 (글로벌 변수)

| 변수 | 선언 위치 | 설명 |
|------|-----------|------|
| `supabaseClient` | auth.js | Supabase 클라이언트 인스턴스 |
| `currentUser` | auth.js | 현재 로그인 사용자 (`null` = 미인증) |
| `draggingCard` | script.js | 마우스 드래그 중인 카드 |
| `touchCard` | script.js | 터치 드래그 중인 카드 |

### 4.2 인증 흐름 (auth.js)

```
페이지 로드
  └→ supabaseClient.auth.onAuthStateChange() 등록

OAuth 클릭 (Google/GitHub)
  └→ signInWithOAuth({ provider, redirectTo: 현재URL })
  └→ Supabase → 소셜 Provider → 앱 URL로 리디렉트 (hash 포함)
  └→ onAuthStateChange('SIGNED_IN', session) 발화

이메일 제출
  └→ signInWithPassword / signUp
  └→ onAuthStateChange 발화

onAuthStateChange(session 있음)
  └→ currentUser = session.user
  └→ showApp(user) — auth-screen 숨김, app 표시, 이메일 표시
  └→ initBoard() 호출 (script.js)

onAuthStateChange(session 없음)
  └→ currentUser = null
  └→ clearBoard() 호출 (script.js)
  └→ showAuthScreen() — app 숨김, auth-screen 표시
```

### 4.3 Supabase DB 흐름 (script.js)

```
initBoard()
  └→ clearBoard() — DOM 카드 전부 제거
  └→ loadFromStorage() — supabaseClient.from('user_boards').select()
  └→ data 없으면 DEFAULT_DATA 사용
  └→ 카드 DOM 생성, 이벤트 등록
  └→ updateCounts()

카드 추가/삭제/이동 완료 시
  └→ saveToStorage() — supabaseClient.from('user_boards').upsert()
```

### 4.4 핵심 함수

| 함수 | 파일 | 역할 |
|------|------|------|
| `signInWithGoogle()` | auth.js | Google OAuth 시작 |
| `signInWithGitHub()` | auth.js | GitHub OAuth 시작 |
| `signInWithEmail(email, pw)` | auth.js | 이메일 로그인 |
| `signUpWithEmail(email, pw)` | auth.js | 이메일 회원가입 |
| `signOut()` | auth.js | 로그아웃 |
| `showApp(user)` | auth.js | 인증 화면→보드 전환 |
| `showAuthScreen()` | auth.js | 보드→인증 화면 전환 |
| `setAuthMode(mode)` | auth.js | 로그인/회원가입 탭 전환 |
| `saveToStorage()` | script.js | Supabase user_boards upsert |
| `loadFromStorage()` | script.js | Supabase user_boards select |
| `initBoard()` | script.js | 보드 초기화 (auth.js에서 호출) |
| `clearBoard()` | script.js | 보드 DOM 초기화 |
| `createCard(text)` | script.js | 카드 DOM 생성 + 이벤트 등록 |
| `setupMouseDrag(card)` | script.js | 마우스 드래그 이벤트 등록 |
| `setupTouchDrag(card)` | script.js | 터치 드래그 이벤트 등록 |
| `setupColumnDrop(column)` | script.js | 컬럼 드롭 이벤트 등록 |

---

## 5. Supabase 구성

### 5.1 테이블 스키마

```sql
CREATE TABLE user_boards (
  user_id   UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  board_data JSONB NOT NULL DEFAULT '{"columns":[...]}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE user_boards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own board"
  ON user_boards FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

### 5.2 board_data JSONB 구조

```json
{
  "columns": [
    { "id": "todo-list",        "cards": ["카드1", "카드2"] },
    { "id": "in-progress-list", "cards": ["카드3"] },
    { "id": "done-list",        "cards": ["카드4"] }
  ]
}
```

### 5.3 OAuth Redirect URL

```
https://weable-kosa.github.io/kosa-vibecoding-2026-3rd/kskyuny/kanban/
```

Supabase Dashboard > Authentication > URL Configuration에 등록 필요.

---

## 6. GitHub Actions 배포

```yaml
# .github/workflows/deploy-kskyuny-kanban.yml
on:
  push:
    branches: [main]
    paths: ['src/exercise/kskyuny/day03/kanban/**']
  workflow_dispatch:

jobs:
  deploy:
    steps:
      - uses: actions/checkout@v4
      - uses: JamesIves/github-pages-deploy-action@v4
        with:
          branch: gh-pages
          folder: src/exercise/kskyuny/day03/kanban
          target-folder: kskyuny/kanban
          clean: false   # 다른 학생 배포 영향 없음
```

---

## 7. 브라우저 호환성

| 기능 | Chrome | Firefox | Safari | Edge | 모바일 |
|------|--------|---------|--------|------|--------|
| Supabase JS v2 | ✅ | ✅ | ✅ | ✅ | ✅ |
| HTML5 Drag API | ✅ | ✅ | ✅ | ✅ | ⚠️ Touch로 대체 |
| Touch Events | ✅ | ✅ | ✅ | ✅ | ✅ |
| CSS Flexbox | ✅ | ✅ | ✅ | ✅ | ✅ |
| LocalStorage (fallback) | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## 8. 보안

| 항목 | 구현 |
|------|------|
| 인증 | Supabase Auth (JWT 기반 세션) |
| 데이터 격리 | RLS Policy — `auth.uid() = user_id` |
| anon key 노출 | 의도적 (RLS로 보호, Supabase 설계 원칙) |
| HTTPS | GitHub Pages 자동 제공 |
