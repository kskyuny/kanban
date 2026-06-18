# Database — Kanban Board

**버전:** 2.0  
**작성일:** 2026-06-18  
**최종 수정:** 2026-06-18

---

## 1. 현재 상태 (v2.0) — Supabase DB ✅

Supabase PostgreSQL을 사용하여 사용자별 보드 데이터를 영속화한다.  
Supabase Auth의 `user_id`를 기준으로 데이터를 격리한다.

---

## 2. 테이블 스키마

### 2.1 user_boards

```sql
CREATE TABLE IF NOT EXISTS user_boards (
  user_id    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  board_data JSONB NOT NULL DEFAULT '{"columns":[
    {"id":"todo-list","cards":[]},
    {"id":"in-progress-list","cards":[]},
    {"id":"done-list","cards":[]}
  ]}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

| 컬럼 | 타입 | 설명 |
|------|------|------|
| `user_id` | UUID (PK) | `auth.users.id` 참조 — 사용자당 1개의 보드 |
| `board_data` | JSONB | 전체 보드 상태 (컬럼 + 카드 목록) |
| `updated_at` | TIMESTAMPTZ | 마지막 저장 시각 |

### 2.2 Row Level Security

```sql
ALTER TABLE user_boards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own board"
  ON user_boards FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

- 모든 접근은 `auth.uid() = user_id` 조건을 통과해야 함
- anon key가 노출되어도 다른 사용자 데이터에 접근 불가

---

## 3. board_data JSONB 구조

```json
{
  "columns": [
    {
      "id": "todo-list",
      "cards": ["디자인 시안 작성", "요구사항 분석"]
    },
    {
      "id": "in-progress-list",
      "cards": ["API 개발"]
    },
    {
      "id": "done-list",
      "cards": ["프로젝트 킥오프"]
    }
  ]
}
```

| 필드 | 타입 | 설명 |
|------|------|------|
| `columns[].id` | string | DOM의 card-list id (고정값) |
| `columns[].cards` | string[] | 카드 텍스트 목록 (순서 = DOM 순서) |

---

## 4. 저장/불러오기 구현

### 4.1 저장 (upsert)

```javascript
async function saveToStorage() {
  if (!currentUser) return;
  const data = {
    columns: [...document.querySelectorAll('.card-list')].map(list => ({
      id: list.id,
      cards: [...list.querySelectorAll('.card')].map(c => c.querySelector('p').textContent)
    }))
  };
  await supabaseClient
    .from('user_boards')
    .upsert({ user_id: currentUser.id, board_data: data, updated_at: new Date().toISOString() });
}
```

### 4.2 불러오기

```javascript
async function loadFromStorage() {
  if (!currentUser) return null;
  const { data, error } = await supabaseClient
    .from('user_boards')
    .select('board_data')
    .eq('user_id', currentUser.id)
    .single();
  if (error || !data) return null;
  return data.board_data;
}
```

### 4.3 저장 트리거

| 이벤트 | 저장 호출 |
|--------|-----------|
| 카드 추가 | confirmBtn 클릭 / Enter |
| 카드 삭제 | delete-btn 클릭 |
| 마우스 드롭 완료 | `dragend` |
| 터치 드롭 완료 | `touchend` / `touchcancel` |

---

## 5. 기본 데이터 (DEFAULT_DATA)

Supabase에 데이터가 없는 신규 사용자에게 표시:

```javascript
const DEFAULT_DATA = {
  columns: [
    { id: 'todo-list',        cards: ['디자인 시안 작성', '요구사항 분석', '데이터베이스 설계'] },
    { id: 'in-progress-list', cards: ['API 개발', '프론트엔드 구현'] },
    { id: 'done-list',        cards: ['프로젝트 킥오프'] },
  ]
};
```

---

## 6. 향후 확장 계획

### v3.0 — 카드 메타데이터

```json
{
  "columns": [
    {
      "id": "todo-list",
      "cards": [
        {
          "id": "card-uuid",
          "text": "API 개발",
          "priority": "high",
          "tags": ["backend"],
          "dueDate": "2026-06-25"
        }
      ]
    }
  ]
}
```

### v5.0 — RDB 정규화 (DatabaseDesign.md 참고)

현재 JSONB blob → `cards` 독립 테이블 분리.  
Supabase Realtime 구독으로 실시간 협업 지원.
