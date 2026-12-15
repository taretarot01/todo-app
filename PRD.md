# PRD — 장보기 앱 (Shopping Todo App)

## 개요

내 컴퓨터에서 동작하는 장보기(할 일) 관리 앱.
로컬 SQLite DB에 데이터를 저장하여 앱을 껐다 켜도 데이터가 유지된다.

---

## 기본 기능 (CRUD)

| 기능 | 설명 |
|---|---|
| 추가 | 품목명·카테고리·수량·마감일 등을 입력하여 목록에 추가 |
| 목록 보기 | 구매 예정 / 구매 완료 / 전체 필터, 카테고리 필터, 검색 |
| 완료 표시 | 오프라인 / 온라인 구매 완료로 표시, 구매 기록 자동 저장 |
| 삭제 | 품목 삭제 (확인 후 삭제) |
| 수정 | 품목 정보 수정 |

---

## 커스텀 기능

### 1. 음성 입력 → 텍스트 변환
- 브라우저 내장 Web Speech API (한국어, 무료, 별도 설치 불필요)
- Chrome / Edge 에서 동작
- 말한 내용이 품목명 입력란에 자동 입력됨

### 2. 카테고리 분류
- 식품 / 음료 / 개인위생 / 생활용품 / 청소용품 / 기타
- 카테고리별 필터링 가능

### 3. 구매 마감일 (언제까지 사야 하나요?)
- 날짜 선택 가능
- 목록에서 남은 일수 표시 (D-day 스타일)
- 임박(2일 이하) 시 주황색, 초과 시 빨간색 경고

### 4. 가격 비교 검색
- 품목 카드에서 검색 아이콘 클릭
- 쿠팡 / 네이버쇼핑 / 다이소 검색 페이지를 새 탭으로 열기
- 직접 스크래핑 없이 브라우저에서 비교 가능

### 5. 구매 완료 표시
- 오프라인 구매 / 온라인 구매 중 선택
- 구매 완료 시 `purchase_history` 테이블에 자동 기록

### 6. 유통기한 관리
- 식품·샴푸·치약 등 유통기한 날짜 입력 가능
- 구매 완료 후 유통기한 알림 탭에서 임박 품목 모니터링
- 만료 14일 이내 품목 자동 집계
- 브라우저 Notification API로 앱 열 때 3일 이내 품목 알림

### 7. 이전 구매 이력 확인 (중복 방지)
- 품목명 입력 시 `purchase_history` 조회
- 이전에 구매한 기록이 있고 아직 "모두 사용 완료" 미체크 시 경고 표시
- 사용 완료 체크된 경우 "다시 추가합니다" 안내

### 8. 구매 기록 탭
- 전체 구매 이력 목록
- "모두 사용 완료" 체크/해제 기능
- 체크 여부가 다음 구매 추가 시 중복 확인에 반영됨

---

## 기술 스택

| 영역 | 기술 | 이유 |
|---|---|---|
| 백엔드 | Python + FastAPI | 가볍고 빠른 REST API, 무료 |
| DB | SQLite | 로컬 파일 기반, 별도 서버 불필요, 무료 |
| ORM | SQLAlchemy 2.x | Python 표준 ORM |
| 프론트엔드 | React 18 + Vite | 빠른 개발 서버, 최신 React |
| 스타일 | Tailwind CSS v3 | 유틸리티 CSS, 빠른 UI |
| 아이콘 | lucide-react | 무료 오픈소스 아이콘 |
| HTTP 클라이언트 | Axios | 간결한 API 호출 |
| 음성 입력 | Web Speech API (브라우저 내장) | 별도 API 키 불필요, 무료 |

---

## DB 구조

### `shopping_items` 테이블 — 장보기 목록

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | INTEGER PK | 기본키 (자동 증가) |
| `name` | TEXT NOT NULL | 품목명 |
| `category` | TEXT | 카테고리 (기본값: '기타') |
| `quantity` | TEXT | 수량 (예: 2개, 1봉지) |
| `status` | TEXT | pending / purchased |
| `purchase_type` | TEXT | online / offline |
| `due_date` | TEXT | 구매 마감일 (YYYY-MM-DD) |
| `expiry_date` | TEXT | 유통기한 (YYYY-MM-DD) |
| `expiry_reminder_days` | INTEGER | 유통기한 알림 기준일 (기본값: 7) |
| `price` | REAL | 가격 |
| `store` | TEXT | 구매처 |
| `notes` | TEXT | 메모 |
| `created_at` | DATETIME | 등록일시 |
| `purchased_at` | DATETIME | 구매 완료일시 |

### `purchase_history` 테이블 — 구매 기록

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | INTEGER PK | 기본키 |
| `item_name` | TEXT | 품목명 (shopping_items.name 소프트 참조) |
| `category` | TEXT | 카테고리 |
| `purchased_at` | DATETIME | 구매일시 |
| `is_fully_used` | BOOLEAN | 모두 사용 완료 여부 |
| `expiry_date` | TEXT | 유통기한 |
| `price` | REAL | 실구매가 |
| `store` | TEXT | 구매처 |
| `notes` | TEXT | 메모 |

### 테이블 간 관계

```
shopping_items  ||--o{  purchase_history
(구매 완료 시 item_name 기준으로 기록 생성 — 소프트 참조)
```

> SQLite는 외래 키(FK)를 소프트하게 처리.
> `item_name`으로 조회하므로 품목 삭제 후에도 이력은 유지됨.

---

## API 엔드포인트

| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/items` | 품목 목록 (카테고리·상태·검색 필터) |
| POST | `/items` | 품목 추가 |
| PUT | `/items/{id}` | 품목 수정 |
| DELETE | `/items/{id}` | 품목 삭제 |
| POST | `/items/{id}/purchase` | 구매 완료 처리 |
| GET | `/history` | 구매 기록 전체 |
| GET | `/history/check/{name}` | 이전 구매 이력 확인 |
| PUT | `/history/{id}/mark-used` | 사용 완료 체크 |
| GET | `/expiry/alerts` | 유통기한 임박 알림 |

---

## 규칙

- 무료 도구만 사용
- 비밀 값은 `.env` 파일에 저장 (`.gitignore`에 포함)
- 인증이 필요할 경우 직접 구현하지 않고 검증된 라이브러리 사용
- 단일 사용자 로컬 앱이므로 로그인 없음

---

## 실행 방법

```bash
# 백엔드
cd backend
pip install -r requirements.txt
uvicorn main:app --reload

# 프론트엔드 (새 터미널)
cd frontend
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 접속
