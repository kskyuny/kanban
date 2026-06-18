# Kanban Board 구현 계획

**최종 수정:** 2026-06-18 | **현재 버전:** v2.0

## 개요
HTML, CSS, JavaScript를 각각 별도 파일로 분리하여 칸반보드를 구현한다.  
Supabase 인증(Google / GitHub / 이메일) + GitHub Pages 배포를 포함한다.

---

## GitHub Pages 배포 URL

```
https://weable-kosa.github.io/kosa-vibecoding-2026-3rd/kskyuny/kanban/
```

---

## 담당자별 작업 분류

### 🙋 내가 해야 할 일 (외부 서비스 설정 — 브라우저 필요)

#### 1. Supabase 프로젝트 생성
- [ ] https://supabase.com 에서 새 프로젝트 생성
- [ ] Project URL과 anon key를 복사해 두기
  - Project URL: `https://xxxx.supabase.co`
  - Anon Key: `eyJhbGci...`

#### 2. Supabase 인증 설정
- [ ] **Supabase Dashboard > Authentication > Providers** 에서:

  **Google OAuth 설정:**
  - Google Cloud Console (https://console.cloud.google.com) 에서:
    - 새 프로젝트 생성 (또는 기존 프로젝트 사용)
    - APIs & Services > Credentials > OAuth 2.0 Client ID 생성
    - Authorized redirect URI에 Supabase 제공 URL 입력:
      `https://<your-project>.supabase.co/auth/v1/callback`
    - Client ID와 Client Secret 복사
  - Supabase Dashboard > Authentication > Providers > Google 활성화
  - Client ID, Client Secret 입력 후 저장

  **GitHub OAuth 설정:**
  - GitHub > Settings > Developer settings > OAuth Apps > New OAuth App:
    - Application name: `Kanban Board`
    - Homepage URL: `https://weable-kosa.github.io/kosa-vibecoding-2026-3rd/kskyuny/kanban/`
    - Authorization callback URL: `https://<your-project>.supabase.co/auth/v1/callback`
    - Client ID와 Client Secret 복사
  - Supabase Dashboard > Authentication > Providers > GitHub 활성화
  - Client ID, Client Secret 입력 후 저장

  **Email 인증:**
  - Authentication > Providers > Email 활성화 확인 (기본 활성화됨)
  - Authentication > Email Templates에서 이메일 내용 확인

#### 3. Supabase Redirect URL 등록
- [ ] **Supabase Dashboard > Authentication > URL Configuration** 에서:
  - Site URL: `https://weable-kosa.github.io/kosa-vibecoding-2026-3rd/kskyuny/kanban/`
  - Redirect URLs에 추가:
    - `https://weable-kosa.github.io/kosa-vibecoding-2026-3rd/kskyuny/kanban/`
    - `http://localhost:*` (로컬 개발용)

#### 4. Supabase DB 테이블 생성
- [ ] **Supabase Dashboard > SQL Editor** 에서 아래 SQL 실행:

```sql
-- 사용자별 보드 데이터 저장 테이블
CREATE TABLE IF NOT EXISTS user_boards (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  board_data JSONB NOT NULL DEFAULT '{"columns":[{"id":"todo-list","cards":[]},{"id":"in-progress-list","cards":[]},{"id":"done-list","cards":[]}]}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security 활성화
ALTER TABLE user_boards ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신의 보드만 접근 가능
CREATE POLICY "Users can manage their own board"
  ON user_boards FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

#### 5. config.js 설정
- [ ] `kanban/config.js` 파일을 열어 아래 두 값을 교체:
  ```javascript
  const SUPABASE_URL = 'https://xxxx.supabase.co';      // 본인 Project URL
  const SUPABASE_ANON_KEY = 'eyJhbGci...';              // 본인 Anon Key
  ```

#### 6. GitHub Pages 활성화
- [ ] GitHub 저장소 > Settings > Pages:
  - Source: **GitHub Actions** 선택
- [ ] 또는 gh-pages 브랜치가 생성되면 Source: `gh-pages` 브랜치 / `/ (root)` 선택

---

### 🤖 Claude가 할 일 (코드 작업)

#### Phase A — GitHub Pages 배포 설정 ✅
- [x] `.github/workflows/deploy-kskyuny-kanban.yml` 생성
  - `src/exercise/kskyuny/day03/kanban/` → gh-pages 브랜치 `/kskyuny/kanban/` 경로에 배포
  - push to main 시 자동 실행

#### Phase B — Supabase 인증 구현 ✅
- [x] `config.js` 생성 (Supabase URL + anon key 템플릿)
- [x] `auth.js` 생성:
  - `supabaseClient` 초기화
  - Google / GitHub OAuth 로그인
  - 이메일 회원가입 / 로그인
  - 로그아웃
  - 세션 상태 감지 (`onAuthStateChange`)
- [x] `index.html` 수정:
  - 인증 화면 UI (소셜 로그인 버튼, 이메일 폼)
  - 앱 영역 분리 (auth-screen / app)
  - 로그아웃 버튼, 사용자 이메일 표시
- [x] `style.css` 수정:
  - 인증 화면 스타일

#### Phase C — Supabase DB 연동 ✅
- [x] `script.js` 수정:
  - `saveToStorage()` → Supabase DB upsert
  - `loadFromStorage()` → Supabase DB select
  - `init()` async 전환
  - 보드 초기화(clearBoard) 추가

#### Phase D — 설계 문서 업데이트 ✅
- [x] `plan.md` (본 파일)
- [x] `docs/PRD.md`
- [x] `docs/TRD.md`
- [x] `docs/UserFlow.md`
- [x] `docs/Design.md`
- [x] `docs/DesignSystem.md`
- [x] `docs/Database.md`
- [x] `docs/TASKS.md`

---

## 파일 구조 (v2.0)

```
kanban/
├── index.html        # 인증 화면 + 칸반보드 UI
├── style.css         # 모바일 우선 반응형 + 인증 화면 스타일
├── config.js         # Supabase URL·anon key (⚠️ 사용자가 채워야 함)
├── auth.js           # Supabase 인증 로직
├── script.js         # 칸반보드 로직 + Supabase DB 연동
├── plan.md
└── docs/
    ├── PRD.md
    ├── TRD.md
    ├── UserFlow.md
    ├── Database.md
    ├── DatabaseDesign.md
    ├── Design.md
    ├── DesignSystem.md
    └── TASKS.md

.github/
└── workflows/
    └── deploy-kskyuny-kanban.yml
```

---

## 기술 스택 (v2.0)

| 레이어 | 기술 |
|--------|------|
| 마크업 | HTML5 |
| 스타일 | CSS3 (Flexbox, Media Query) |
| 로직 | Vanilla JS (ES6+) |
| 인증 | Supabase Auth (Google / GitHub / Email) |
| DB | Supabase (PostgreSQL, JSONB) |
| 배포 | GitHub Pages + GitHub Actions |

---

## 향후 개선 가능 사항
- [ ] 카드 내용 인라인 편집 기능
- [ ] 카드 우선순위 / 태그 / 마감일 추가
- [ ] 컬럼 추가 / 삭제 기능
- [ ] 실시간 협업 (Supabase Realtime)
