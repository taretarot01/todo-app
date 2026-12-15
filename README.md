# 장보기 ToDo 앱

🌐 **실행 화면**: https://taretarot01.github.io/todo-app/

🔗 **GitHub 저장소**: https://github.com/taretarot01/todo-app

장볼 품목을 관리하는 Todo 앱입니다.  
로컬 SQLite로 시작해 Supabase(클라우드 PostgreSQL)로 전환하고, RLS로 사용자별 데이터를 격리합니다.

## 기술 스택

| 영역 | 기술 |
|---|---|
| 프론트엔드 | React 18 + Vite + Tailwind CSS |
| 백엔드 | Python + FastAPI |
| DB (로컬) | SQLite (todo.db) |
| DB (클라우드) | Supabase (PostgreSQL + RLS) |
| 인증 | Supabase Auth (이메일/비밀번호) |

## 주요 기능

- 품목 추가·수정·삭제·구매 완료 처리
- 카테고리 필터, 검색
- 유통기한 알림
- 구매 기록 조회
- **음성 입력**: 한국어로 말하면 품목·구매처·날짜·카테고리 자동 파싱
- **로그인**: 사용자마다 본인 데이터만 조회·수정 가능 (RLS)

## 작동 화면

<!-- 아래 경로의 이미지를 screenshots/ 폴더에 넣어 주세요 -->

### 로그인 화면 (Supabase Auth)
![로그인](screenshots/login-screen.jpg)

### 메인 화면
![메인 화면](screenshots/main-screen.jpg)

### 품목 추가 모달
![품목 추가](screenshots/add-modal.jpg)

## 로컬 실행 방법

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

`.env` 파일 (backend/.env):
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-publishable-key
```

## 확인 기록

> 아래는 로컬 DB → 클라우드 전환 및 RLS 적용을 직접 확인한 내용입니다.

**로컬 SQLite 단계 (CRUD · 데이터 유지)**

- 품목 추가·수정·삭제·구매 완료 처리가 정상 동작함을 확인했습니다.
- 앱(프론트엔드·백엔드)을 종료했다가 재시작해도 todo.db에 데이터가 그대로 남아 있음을 확인했습니다.

**Supabase 클라우드 전환 · RLS**

- 백엔드 코드를 SQLite에서 Supabase(PostgreSQL)로 전환 후 todo.db 없이도 앱이 동작함을 확인했습니다.
- Supabase 대시보드 → Table Editor에서 shopping_items 테이블에 행이 쌓이는 것을 확인했습니다.
- RLS 정책(`auth.uid() = user_id`) 적용 후, 로그인한 사용자는 본인 항목만 조회·수정·삭제 가능합니다.
- `.env`에만 접속 키를 보관하고 `.gitignore`로 커밋에서 제외했습니다.

---

## 보안 원칙

- DB 접근 코드는 백엔드에만 존재, 프론트엔드는 API만 호출
- 접속 키는 `.env`로 관리 (`.gitignore`에 포함)
- Supabase service_role 키 미사용 — Publishable key + 사용자 JWT만 사용
- RLS 정책: 로그인한 사용자가 `auth.uid() = user_id` 행만 접근 가능
