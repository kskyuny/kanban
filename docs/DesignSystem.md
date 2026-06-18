# Design System — Kanban Board

**버전:** 1.2  
**작성일:** 2026-06-18  
**최종 수정:** 2026-06-18

---

## 1. 색상 (Colors)

### 기본 팔레트

| 토큰 | 값 | 용도 |
|------|----|------|
| `color-bg-app` | `#f0f2f5` | 앱 전체 배경 |
| `color-bg-header` | `#1a1a2e` | 헤더 배경 |
| `color-bg-column` | `#e4e9f0` | 컬럼 배경 |
| `color-bg-card` | `#ffffff` | 카드 배경 |
| `color-bg-modal` | `#ffffff` | 모달 배경 |
| `color-overlay` | `rgba(0,0,0,0.45)` | 모달 오버레이 |

### 상태 색상

| 토큰 | 값 | 용도 |
|------|----|------|
| `color-todo` | `#e67e22` | To-Do 컬럼 강조 |
| `color-in-progress` | `#2980b9` | In-Progress 컬럼 강조 |
| `color-done` | `#27ae60` | Done 컬럼 강조 |

### 인터랙션 색상

| 토큰 | 값 | 용도 |
|------|----|------|
| `color-primary` | `#4e8cff` | 드롭 하이라이트, 버튼 |
| `color-primary-dark` | `#2d6cdf` | 버튼 hover |
| `color-danger` | `#e74c3c` | 삭제 버튼 hover |
| `color-danger-bg` | `#fdecea` | 삭제 버튼 hover 배경 |

### 텍스트 색상

| 토큰 | 값 | 용도 |
|------|----|------|
| `color-text-primary` | `#1a1a2e` | 주 텍스트 |
| `color-text-secondary` | `#333` | 카드 본문 |
| `color-text-muted` | `#888` | 뱃지 숫자, 버튼 |
| `color-text-header` | `#ffffff` | 헤더 텍스트 |

---

## 2. 타이포그래피 (Typography)

| 요소 | font-size (mobile) | font-size (desktop) | font-weight | 비고 |
|------|--------------------|---------------------|-------------|------|
| 앱 제목 (h1) | 1.3rem | 1.6rem | 700 | letter-spacing: 1px |
| 컬럼 제목 (h2) | 0.95rem | 0.95rem | 700 | uppercase, letter-spacing: 0.5px |
| 카드 본문 (p) | 0.92rem | 0.92rem | 400 | line-height: 1.5, word-break: break-all |
| 버튼 텍스트 | 1rem | 0.9rem | 600 | 모달 버튼 |
| 뱃지 숫자 | 0.78rem | 0.78rem | 600 | — |
| 모달 제목 (h3) | 1.1rem | 1.1rem | 700 | — |

**Font Family:** `'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`

---

## 3. 간격 (Spacing)

| 토큰 | 값 | 용도 |
|------|----|------|
| `space-xs` | 4px | 카드 리스트 상단 패딩 |
| `space-sm` | 8px | 카드 내 삭제 버튼 위치 |
| `space-md` | 10px | 카드 간격, 버튼 패딩 |
| `space-lg` | 14px | 카드 내부 패딩 |
| `space-xl` | 16px | 컬럼 헤더 패딩 |
| `space-2xl` | 24px | 보드 컬럼 간격 |
| `space-3xl` | 32px | 보드 외부 패딩 |

---

## 4. 테두리 반경 (Border Radius)

| 토큰 | 값 | 적용 |
|------|----|------|
| `radius-sm` | 4px | 삭제 버튼 |
| `radius-md` | 8px | 카드, 버튼, textarea, 뱃지 |
| `radius-lg` | 12px | 컬럼, 모달 |

---

## 5. 그림자 (Shadow)

| 토큰 | 값 | 적용 |
|------|----|------|
| `shadow-card` | `0 1px 4px rgba(0,0,0,0.08)` | 카드 기본 |
| `shadow-card-hover` | `0 4px 12px rgba(0,0,0,0.14)` | 카드 hover |
| `shadow-card-drag` | `0 8px 24px rgba(0,0,0,0.18)` | 카드 dragging |
| `shadow-column` | `0 2px 6px rgba(0,0,0,0.08)` | 컬럼 기본 |
| `shadow-column-drag` | `0 0 0 2px #4e8cff, 0 4px 16px rgba(78,140,255,0.2)` | 컬럼 드롭 대상 |
| `shadow-header` | `0 2px 8px rgba(0,0,0,0.2)` | 헤더 |
| `shadow-modal` | `0 8px 32px rgba(0,0,0,0.18)` | 모달 |

---

## 6. 트랜지션 (Transition)

| 속성 | 값 | 적용 |
|------|----|------|
| 카드 hover | `box-shadow 0.15s, transform 0.15s, opacity 0.15s` | 카드 |
| 컬럼 drag | `box-shadow 0.2s` | 컬럼 |
| 버튼 배경 | `background 0.15s, color 0.15s` | 모든 버튼 |
| 삭제 버튼 | `color 0.15s, background 0.15s` | 삭제 버튼 |
| textarea border | `border-color 0.15s` | 모달 입력 |

---

## 7. 반응형 브레이크포인트

| 토큰 | 값 | 설명 |
|------|----|------|
| `breakpoint-mobile` | ~767px | 기본(모바일 우선) |
| `breakpoint-desktop` | 768px+ | `@media (min-width: 768px)` |

### 모바일 vs 데스크탑 차이

| 항목 | 모바일 | 데스크탑 |
|------|--------|----------|
| 보드 방향 | flex-direction: column | flex-direction: row |
| 컬럼 너비 | width: 100% | width: 300px (고정) |
| 보드 padding | 16px | 32px |
| 보드 gap | 16px | 24px |
| 헤더 font-size | 1.3rem | 1.6rem |
| 헤더 padding | 16px 20px | 18px 32px |
| 모달 정렬 | align-items: flex-end (하단) | align-items: center (중앙) |
| 모달 border-radius | 16px 16px 0 0 | 12px |
| 모달 너비 | 100% | 360px |
| 모달 버튼 | flex:1, min-height:48px | auto, padding:8px 22px |
| 삭제 버튼 | 항상 표시 | hover 시 표시 |

---

## 8. 컴포넌트 인벤토리

| 컴포넌트 | CSS 클래스 | 상태 | 비고 |
|----------|-----------|------|------|
| 보드 | `.board` | — | mobile: column / desktop: row |
| 컬럼 | `.column` | `.drag-over` | — |
| 컬럼 헤더 | `.column-header` | — | — |
| 카드 수 뱃지 | `.card-count` | — | JS로 실시간 갱신 |
| 카드 리스트 | `.card-list` | `.drag-over-list` | 드롭 대상 영역 |
| 카드 | `.card` | `.dragging` | touch-action: none |
| 터치 Ghost | `.touch-ghost` | — | position:fixed, pointer-events:none |
| 삭제 버튼 | `.delete-btn` | `:hover`, `:active` | mobile: 항상 / desktop: hover |
| 드롭 플레이스홀더 | `.drop-placeholder` | — | 마우스/터치 공유 |
| 추가 버튼 | `.add-card-btn` | `:hover`, `:active` | min-height: 44px |
| 모달 오버레이 | `.modal-overlay` | `.active` | mobile: flex-end / desktop: center |
| 모달 | `.modal` | — | — |
| 확인 버튼 | `#modal-confirm` | `:hover`, `:active` | — |
| 취소 버튼 | `#modal-cancel` | `:hover`, `:active` | — |
