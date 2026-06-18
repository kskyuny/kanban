# Database Design — Kanban Board

**버전:** 1.0  
**작성일:** 2026-06-18  
**작성자:** kskyuny

---

## 1. 개요

현재 v1.0은 서버/DBMS 없이 브라우저 DOM 상태만으로 동작한다.  
향후 **PostgreSQL** 또는 **MSSQL** 기반 RDB와 연동을 고려하여 데이터 모델을 설계한다.  
현재 단계(LocalStorage)와 RDB 연동 단계 모두에서 동일한 논리 구조를 유지한다.

---

## 2. 엔티티 관계 다이어그램 (ERD)

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│    boards    │  1 : N  │   columns    │  1 : N  │    cards     │
│──────────────│─────────│──────────────│─────────│──────────────│
│ id (PK)      │         │ id (PK)      │         │ id (PK)      │
│ title        │         │ board_id(FK) │         │ column_id(FK)│
│ created_at   │         │ title        │         │ title        │
│ updated_at   │         │ position     │         │ description  │
└──────────────┘         │ created_at   │         │ position     │
                         │ updated_at   │         │ priority     │
                         └──────────────┘         │ due_date     │
                                                   │ created_at   │
                                                   │ updated_at   │
                                                   └──────┬───────┘
                                                          │ 1 : N
                                                   ┌──────▼───────┐
                                                   │   card_tags  │
                                                   │──────────────│
                                                   │ id (PK)      │
                                                   │ card_id (FK) │
                                                   │ name         │
                                                   └──────────────┘
```

---

## 3. 테이블 정의

### 3.1 boards

보드 단위 루트 엔티티. 향후 다중 보드 지원을 위해 설계.

```sql
CREATE TABLE boards (
    id          SERIAL          PRIMARY KEY,              -- PostgreSQL
    -- id       INT IDENTITY(1,1) PRIMARY KEY,           -- MSSQL
    title       VARCHAR(100)    NOT NULL,
    created_at  TIMESTAMP       NOT NULL DEFAULT NOW(),   -- PostgreSQL
    updated_at  TIMESTAMP       NOT NULL DEFAULT NOW()    -- PostgreSQL
    -- created_at DATETIME2     NOT NULL DEFAULT GETDATE(), -- MSSQL
    -- updated_at DATETIME2     NOT NULL DEFAULT GETDATE()  -- MSSQL
);
```

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | SERIAL / INT IDENTITY | PK | 보드 고유 식별자 |
| title | VARCHAR(100) | NOT NULL | 보드 이름 |
| created_at | TIMESTAMP / DATETIME2 | NOT NULL, DEFAULT NOW() | 생성 시각 |
| updated_at | TIMESTAMP / DATETIME2 | NOT NULL, DEFAULT NOW() | 수정 시각 |

---

### 3.2 columns

보드에 속하는 컬럼(To-Do, In-Progress, Done 등).

```sql
CREATE TABLE columns (
    id          SERIAL          PRIMARY KEY,              -- PostgreSQL
    -- id       INT IDENTITY(1,1) PRIMARY KEY,           -- MSSQL
    board_id    INT             NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    title       VARCHAR(100)    NOT NULL,
    position    SMALLINT        NOT NULL DEFAULT 0,
    created_at  TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_columns_board_id ON columns(board_id);
```

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | SERIAL / INT IDENTITY | PK | 컬럼 고유 식별자 |
| board_id | INT | FK → boards.id, CASCADE | 소속 보드 |
| title | VARCHAR(100) | NOT NULL | 컬럼 이름 (예: "To-Do") |
| position | SMALLINT | NOT NULL, DEFAULT 0 | 컬럼 표시 순서 (0부터 시작) |
| created_at | TIMESTAMP | NOT NULL | 생성 시각 |
| updated_at | TIMESTAMP | NOT NULL | 수정 시각 |

---

### 3.3 cards

컬럼에 속하는 개별 작업 카드.

```sql
CREATE TABLE cards (
    id          SERIAL          PRIMARY KEY,              -- PostgreSQL
    -- id       INT IDENTITY(1,1) PRIMARY KEY,           -- MSSQL
    column_id   INT             NOT NULL REFERENCES columns(id) ON DELETE CASCADE,
    title       VARCHAR(200)    NOT NULL,
    description TEXT            NULL,
    position    SMALLINT        NOT NULL DEFAULT 0,
    priority    VARCHAR(10)     NOT NULL DEFAULT 'medium'
                CHECK (priority IN ('low', 'medium', 'high')),
    due_date    DATE            NULL,
    created_at  TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cards_column_id ON cards(column_id);
```

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | SERIAL / INT IDENTITY | PK | 카드 고유 식별자 |
| column_id | INT | FK → columns.id, CASCADE | 소속 컬럼 |
| title | VARCHAR(200) | NOT NULL | 카드 제목 |
| description | TEXT | NULL | 카드 상세 설명 (optional) |
| position | SMALLINT | NOT NULL, DEFAULT 0 | 컬럼 내 카드 순서 |
| priority | VARCHAR(10) | CHECK IN ('low','medium','high') | 우선순위 |
| due_date | DATE | NULL | 마감일 |
| created_at | TIMESTAMP | NOT NULL | 생성 시각 |
| updated_at | TIMESTAMP | NOT NULL | 수정 시각 |

---

### 3.4 card_tags

카드에 붙는 태그. 카드:태그 = 1:N.

```sql
CREATE TABLE card_tags (
    id          SERIAL          PRIMARY KEY,
    card_id     INT             NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
    name        VARCHAR(50)     NOT NULL,
    UNIQUE (card_id, name)
);

CREATE INDEX idx_card_tags_card_id ON card_tags(card_id);
```

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | SERIAL / INT IDENTITY | PK | 태그 고유 식별자 |
| card_id | INT | FK → cards.id, CASCADE | 소속 카드 |
| name | VARCHAR(50) | NOT NULL | 태그 이름 |
| (card_id, name) | — | UNIQUE | 동일 카드에 중복 태그 방지 |

---

## 4. 초기 데이터 (Seed)

```sql
-- 기본 보드 생성
INSERT INTO boards (title) VALUES ('My Kanban Board');

-- 기본 컬럼 생성 (board_id = 1 가정)
INSERT INTO columns (board_id, title, position) VALUES
    (1, 'To-Do',       0),
    (1, 'In-Progress', 1),
    (1, 'Done',        2);

-- 샘플 카드 (column_id 1=To-Do, 2=In-Progress, 3=Done 가정)
INSERT INTO cards (column_id, title, position) VALUES
    (1, '디자인 시안 작성',  0),
    (1, '요구사항 분석',     1),
    (1, '데이터베이스 설계', 2),
    (2, 'API 개발',          0),
    (2, '프론트엔드 구현',   1),
    (3, '프로젝트 킥오프',   0);
```

---

## 5. 주요 쿼리

### 5.1 보드 전체 데이터 조회 (컬럼 + 카드 + 태그)

```sql
SELECT
    c.id            AS column_id,
    c.title         AS column_title,
    c.position      AS column_position,
    k.id            AS card_id,
    k.title         AS card_title,
    k.description,
    k.position      AS card_position,
    k.priority,
    k.due_date,
    k.created_at,
    STRING_AGG(t.name, ',') AS tags   -- PostgreSQL
    -- STRING_AGG(t.name, ',') WITHIN GROUP (ORDER BY t.name) AS tags  -- MSSQL
FROM columns c
LEFT JOIN cards k   ON k.column_id = c.id
LEFT JOIN card_tags t ON t.card_id = k.id
WHERE c.board_id = 1
GROUP BY c.id, c.title, c.position,
         k.id, k.title, k.description,
         k.position, k.priority, k.due_date, k.created_at
ORDER BY c.position, k.position;
```

### 5.2 카드 이동 (컬럼 변경 + 순서 업데이트)

```sql
-- 카드를 다른 컬럼으로 이동
UPDATE cards
SET column_id = :target_column_id,
    position  = :new_position,
    updated_at = NOW()
WHERE id = :card_id;
```

### 5.3 카드 추가

```sql
INSERT INTO cards (column_id, title, position)
VALUES (:column_id, :title,
        (SELECT COALESCE(MAX(position), -1) + 1 FROM cards WHERE column_id = :column_id))
RETURNING id;  -- PostgreSQL
-- OUTPUT INSERTED.id;  -- MSSQL
```

### 5.4 카드 삭제

```sql
DELETE FROM cards WHERE id = :card_id;
-- card_tags는 ON DELETE CASCADE로 자동 삭제
```

---

## 6. DBMS별 주요 차이점

| 항목 | PostgreSQL | MSSQL |
|------|-----------|-------|
| 자동 증가 PK | `SERIAL` 또는 `BIGSERIAL` | `INT IDENTITY(1,1)` |
| 현재 시각 | `NOW()` / `CURRENT_TIMESTAMP` | `GETDATE()` / `SYSDATETIME()` |
| 날짜시간 타입 | `TIMESTAMP` | `DATETIME2` |
| 문자열 집계 | `STRING_AGG(col, ',')` | `STRING_AGG(col, ',') WITHIN GROUP (...)` |
| INSERT 후 ID 반환 | `RETURNING id` | `OUTPUT INSERTED.id` |
| 문자열 타입 | `TEXT` | `NVARCHAR(MAX)` |
| BOOLEAN | `BOOLEAN` | `BIT` |

---

## 7. 마이그레이션 전략

### v1.0 → v2.0 (LocalStorage → RDB)

1. RDB에 위 스키마 적용 (`boards`, `columns`, `cards`, `card_tags`)
2. 프론트엔드에서 직접 LocalStorage 읽기/쓰기 → REST API 호출로 교체
3. API 엔드포인트 예시:

| Method | Endpoint | 동작 |
|--------|----------|------|
| GET | `/api/boards/:id` | 보드 전체 조회 |
| POST | `/api/cards` | 카드 추가 |
| PATCH | `/api/cards/:id` | 카드 이동/수정 |
| DELETE | `/api/cards/:id` | 카드 삭제 |
| PATCH | `/api/columns/:id/reorder` | 컬럼 내 카드 순서 일괄 업데이트 |

4. LocalStorage 데이터 → RDB 초기 마이그레이션 스크립트 작성 후 1회 실행
