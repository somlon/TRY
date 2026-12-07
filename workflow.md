# workflow.md — 기말 프로젝트 세션 인계 기록

새 세션은 맨 아래 항목의 "다음 할 일"부터 이어서 작업한다(CLAUDE.md 규칙 2).

## 세션 1 — 2026-12-05
- 브랜치: `claude/final-project-cafe-pickup` (PR: https://github.com/somlon/TRY/pull/7)
- 세션 ID: `session_018FeffAoMqmaJtF2i1SYr1Q` (과제 3을 진행한 세션)
- 강의록 원본 보유: 이 세션 업로드 폴더에 1~14강 · 기말 안내(1차 · 최종) · 과제 3 PDF
- **제출 마감 12/6(일) 23:59** (지연 12/7 11:59, -10점) · 발표 12/8(화)

### 사용자 결정 (2026-12-05)
- 미결 사항 추천안대로: enum 대신 String + 검사 함수 / $transaction 대신 개수 확인 후 등록 / @@index 제외 /
  점주 권한은 req.user.role 확인 / 시간대 한도 5 / 영업시간 09:00~18:00(→ 22:00으로 변경, 세션 2) / 주문 이력 있는 메뉴 삭제 409 /
  주문 취소는 CANCELED로 변경(204) / 시드에 점주 · 손님 계정
- Supabase: **수업용 프로젝트(일시 중지 상태)** 사용 — 사용자가 Restore · Secret 등록 · reset 동의 필요
- 시연 순서 · 템포 정리, 1~14강 기반 질의응답 예상 질문 리스트(쉬운 것 → 복잡한 것) 요청

### 다음 할 일
1. 서버 구현 → 로컬 검증 → 화면 → Supabase 워크플로 → 시연 순서 · 질문 리스트 → 설명 문서 초안

### 진행 (2026-12-05)
- `58698eb` 명세 §11 · CLAUDE.md · workflow.md
- `5f8d142` 서버 구현 + seed + requests.http(01~40) — 로컬 PostgreSQL에서 40/40
- `a7cd3bc` 화면 6개(14강 방식) · Playwright 확인 · `final-supabase-check.yml`
- 발표 준비 문서 `기말프로젝트-발표준비.md`(시연 대본 · 질문 87개, 제출 폴더 밖)

### 다음 할 일
1. (사용자) **기말용 새 Supabase 프로젝트**를 만듦(수업용 대신, 2026-12-05). 스크린샷으로 단계별 확인 중:
   ① 프로젝트 · 서울 리전 · 빈 Table Editor ② Connect → Session pooler ③ 비밀번호 넣어 완성 ④ secret `FINAL_DATABASE_URL` 등록 ⑤ reset 동의 문장
2. 동의 문장으로 `.github/final-supabase-request.txt` push → 결과 확인
3. 설명 문서 PDF 초안(6항목, 화면 캡처는 Playwright) → 제출 zip(`김세창_60221303_고급웹final.zip`)

- 사용자 확인 완료(스크린샷): final proj Healthy · 빈 public · Session pooler(`aws-0-ap-southeast-2` 시드니 — 시연 시 약간 느릴 수 있음) · secret `FINAL_DATABASE_URL` 등록
- 사용자 reset 동의(채팅 원문): `기말용 Supabase 프로젝트(final proj)에서 npm run reset을 여러 번 실행하는 것에 동의합니다` → 요청 파일 push
- **Supabase 검증 성공** (run 47481878789, `2e98abd`): reset 2회 성공(시드 사용자 4 · 메뉴 8 · 주문 6), requests.http **40/40**, 마지막 reset 후 초기 상태
- 다음: (사용자) Table Editor 스크린샷 확인 → 설명 문서 PDF 초안 → 제출 zip
- 사용자 스크린샷: final proj Table Editor에 `_prisma_migrations` · `menus` · `order_items` · `orders` · `users` 생성 확인 → **Supabase 세팅 완료**

## 세션 2로 인계 (2026-12-05, 세션 1 컨텍스트가 압축 직전이라 규칙 2를 앞당겨 적용)
### 다음 할 일 (마감 12/6 23:59)
1. **설명 문서 PDF** `김세창_60221303_고급웹final.pdf` — 최종 안내 7쪽의 순서 · 제목 그대로 6항목:
   ① 표지(과목명 고급웹프로그래밍 · 프로젝트 이름 · 김세창 · 60221303)
   ② 개요와 실행 방법(주제 · 대상 사용자 · 실행 순서 `.env.example 복사 → npm install → npm run reset → npm run dev` · 시드 계정 표(비밀번호 pass1234) · **1차 제안서와 달라진 내용과 이유**: 점주 주문 관리 화면을 주문 목록에 합침, enum → String, $transaction 미사용(한계), 인증을 Passport로 확정, 주문 취소 = CANCELED)
   ③ 데이터 모델(관계도 — User 1:N Order · User 1:N Menu · Order 1:N OrderItem · Menu 1:N OrderItem, 모델별 주요 필드)
   ④ API 목록 표(메서드 · 경로 · 로그인 필요 · 성공 · 실패 코드) — src/routes/*.ts와 Controller 기준
   ⑤ 화면과 동작 흐름도: 화면 캡처(Playwright, 로컬 PostgreSQL + 시드) + 14강 66쪽 형식 표(사용자 동작 → fetch 요청 → Router · Controller → 응답 → 화면 표시) — 로그인 · 주문 등록 · U-1 · U-2 · U-3 동작별
   ⑥ 고유 기능 U-1~U-3: 처리 규칙 · 구현 위치(파일과 함수: orderController.checkPickupAt · parsePickupAt · priceItems · changeStatus · update · cancel, orderStore.countActiveInSlot, types.NEXT_STATUS) · 거부 시 상태 코드
   - HTML로 작성해 Playwright `page.pdf()`로 PDF. 원본 HTML · 캡처는 저장소 최상위 `기말프로젝트-설명문서/`(제출 폴더 밖). PDF는 SendUserFile로 사용자에게 전달
2. **제출 zip** `김세창_60221303_고급웹final.zip` — `git ls-files 기말프로젝트-cafe-pickup` 기준(node_modules · .env · src/generated 제외, prisma/migrations · seed.ts · public 포함), 한글 파일명 UTF-8 플래그(Python zipfile). 새 폴더에 풀어 `npm ci` → `npm run check` 확인 후 SendUserFile
3. 사용자에게 남은 일 안내: 설명 문서 검토, 발표 준비(`기말프로젝트-발표준비.md`), 시연 전 final proj 일시 중지 여부 확인
### 참고
- 로컬 DB: `pg_ctlcluster 16 main start` → `CREATE DATABASE cafe_pickup` → `.env`(.env.example 복사, DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cafe_pickup, postgres 비밀번호 'postgres') → `npm install` → `npx prisma migrate deploy` → `npx prisma db seed` (Prisma가 AI의 migrate reset을 막으므로 reset 대신 이 방법)
- 요청 검증: `python3 -I .github/scripts/run_requests_http.py 기말프로젝트-cafe-pickup/requests.http http://localhost:3000`
- Supabase 재검증이 필요하면 `.github/final-supabase-request.txt` 2번째 줄(시각)만 바꿔 push(동의는 이미 받음: 여러 번)

## 세션 2 — 2026-12-05
- 이전 세션: `session_018FeffAoMqmaJtF2i1SYr1Q`
- **설명 문서 PDF 완료**: `기말프로젝트-설명문서/김세창_60221303_고급웹final.pdf`(12쪽, A4) — 원본 `설명문서.html` · 캡처 `img/`(Playwright, 로컬 PostgreSQL + 시드, 12장)
  - 6항목: ① 표지 ② 개요 · 실행 방법 · 시드 계정 · 제안서 대비 변경 ③ 관계도(SVG) · 필드 ④ API 표 15개 ⑤ 화면 6개 · 캡처 · 흐름도 6개(14강 형식) ⑥ U-1~U-3 규칙 · 구현 위치 · 거부 코드
  - 다시 만들기: 스크래치 스크립트 대신 Playwright `page.pdf()`로 `설명문서.html` 렌더(A4, printBackground, 바닥글 쪽 번호)
- **제출 zip 완료**: `기말프로젝트-설명문서/김세창_60221303_고급웹final.zip`(`git ls-files 기말프로젝트-cafe-pickup` 44개, UTF-8 이름)
  - 새 폴더에 풀어 `.env` 복사(DATABASE_URL 입력) → `npm ci` → `npm run check` 통과 → 빈 DB `migrate deploy` → `db seed` → requests.http **40/40**
  - 주의: `.env`의 DATABASE_URL이 비어 있으면 `npm install`의 postinstall(prisma generate)이 실패 — 설명 문서 실행 방법에 "연결 문자열 입력" 명시

### 다음 할 일 (사용자)
1. 설명 문서 PDF 검토(수정 요청 시 `설명문서.html` 고쳐 다시 렌더)
2. LMS에 zip + PDF 제출 (마감 12/6 23:59)
3. 발표 준비(`기말프로젝트-발표준비.md`), 시연 전 final proj(Supabase) 일시 중지 여부 확인

## 세션 2 (계속) — 시연 가이드 · CSS 수정
- 시연 리허설(Playwright, 로컬 DB)에서 버그 발견 → 수정: `public/css/style.css`의 `form { display: grid }`가 `hidden` 속성을 덮어써 판매 중지 메뉴의 주문 폼 · 제조 중 주문의 수정 폼 · 새 메뉴 화면의 삭제 버튼이 보였음 → `[hidden] { display: none !important; }` 추가
  - 설명 문서 캡처 12장 · PDF 다시 생성, 제출 zip 다시 생성(44개), requests.http 40/40 · check 통과
- 시연 대본 오류 수정: 시드는 2030-01-20 12:00 시간대에 4건 → 시연 전 **사전 주문 1건(#7)**으로 5/5를 채워야 시연 중 409
- `기말프로젝트-발표/시연가이드.pdf`(3쪽, 원본 html은 사용자 요청으로 삭제) — 준비 체크리스트 · 입력값 메모 · 2분 순서표 · 문제 대처 · 질의응답 때 열 코드
- 다음 할 일(사용자): 설명 문서 · 시연 가이드 검토 → LMS 제출(12/6 23:59) → 리허설

## 세션 2 (계속) — 영업 마감 22:00으로 변경 (사용자 결정, 2026-12-05)
- 사용자가 노트북 `.env`의 `CLOSE_TIME`을 22:00으로 바꿈 → 제출물 전체 반영 선택
- 변경: `.env.example` · `config.ts` 기본값 · `menu.html` 안내 문구 · `requests.http`(머리말, 20번 → 2030-01-15 22:30 주문 400) · PROJECT_SPEC §11.1 · 설명 문서 · 발표준비.md · 시연 가이드 PDF
- 검증: requests.http 40/40 · check 통과, 캡처 · 설명 문서 PDF · 시연 가이드 PDF · zip(44개) 재생성
- **이후 영업시간은 09:00~22:00 기준**

## 세션 2 (계속) — 시연 상태 세팅 (사용자 요청, 2026-12-06)
- `기말프로젝트-발표/시연준비.sql`(제출 zip 밖): reset 직후 실행 → 12:00 시간대 외 주문 삭제 + 손님B 주문 1건 추가(#7) → 주문 5건(5/5 가득), 손님A 0건. 두 번 실행해도 안전
- `.github/workflows/final-supabase-demo.yml` + `.github/final-supabase-demo-request.txt`(1줄 = 기존 reset 동의 문장) → Supabase final proj에 reset → SQL → 주문 목록 확인
- 로컬 검증: SQL 2회 실행 후 5건 · 시연 순서 리허설(첫 주문 #8, 12:00 주문 409) 통과
- 시연 가이드 PDF 갱신(사전 주문 단계 → SQL, 전날 · 아침 · 문제 대처 표 수정). 원본 html은 저장하지 않음
- **주의**: 이후 `npm run reset`이나 requests.http를 실행하면 시연 상태가 지워짐 → 다시 SQL 실행
- (12/6) 사용자 요청: U-1 시연 시간대를 **2026-12-13 13:00(KST)**로 변경 → `시연준비.sql`이 남은 손님B 주문을 그 시간대로 옮김(옛 SQL 적용 DB에 실행해도 같은 결과). 가이드 PDF · 발표준비.md · 데모 워크플로 확인 조건 수정 후 Supabase 재적용
  - 가이드 원본 html은 저장소에 두지 않음(사용자 요청). 다시 고칠 때는 git 기록(삭제 직전 커밋)에서 꺼내 위 변경을 반영
- (12/6) 사용자 요청: 상단 제목의 ☕ 로고(이모지) 삭제(nav.js) → 40/40 · check 통과, 캡처 · 설명 문서 PDF · zip 재생성
- (12/6) 사용자 요청: 시연 주문 번호를 #1~#5로 → `시연준비.sql`에 ④ 새 주문을 #5로 변경 ⑤ setval로 다음 번호 #6. 가이드의 #7 → #1~#5, #8 → #6. 데모 워크플로가 id 1~5도 확인
- (12/6) 사용자 요청: 소스 주석의 관련 강의 번호(예: (13강)) 23곳 삭제 → check · 40/40 통과, zip 재생성. PROJECT_SPEC.md · 설명 문서 PDF의 강의 언급은 유지
- (12/6) 사용자 요청: 설명 문서에서 평가 항목 밖 보충 설명(.env 변수 문단 · 시드 데이터 열 · 2030 문장 · 2.2 아래 문단 · 서버 구조 박스 · 화면 6개 표 · 상단 메뉴 문단 · 5장 첫 문단 · 검증 결과 박스)과 1.4장 삭제, 캡처 12장 재촬영 → PDF 10쪽. 1.4는 최종 안내 7쪽 항목이라 감점 가능성 안내함
- (12/6) 사용자 요청: 1.4장(제안서와 달라진 내용) 다시 넣음 → PDF 11쪽
- (12/6) 사용자 요청: 설명 문서 1.4장의 강의 번호 3곳 삭제(문서 전체에 강의 번호 없음)
- (12/6) 사용자 요청: 1.4 @@index 행 이유를 '강의 범위 밖입니다.'로 변경
- (12/6) 사용자 요청: U-1 한계 행 삭제, 전체 검토 — 주석의 명세서 번호(R-*, TBD-*) 9곳 삭제, 문서 함수명 · API 표(15=라우트 15) 대조 일치, zip에서 PROJECT_SPEC.md 제외(43개), 새 폴더 자가 점검(install · check · deploy+seed · dev · 40/40 · 화면 14개) 통과. 제출물 묶음 zip 생성
- (12/7) 사용자 요청: 강의별 Q&A 문서 `기말프로젝트-발표/QNA.md`(1~14강 + 고유 기능, 질문 66개, 실제 코드 발췌 + 파일:줄). 강의 원본은 세션에 없어 lectures.json(과제 3 브랜치) · 발표준비.md 주제 기준으로 작성
- (12/7) 사용자 요청: QNA.md를 난이도별로 재작성 — 1~14강 + 고유 기능마다 기초 · 중급 · 심화 1개씩(45개), 기초 → 중급 → 심화 순서, 강의별 번호 표 포함
- (12/7) 사용자 요청: QNA.md를 PDF로(`기말프로젝트-발표/QNA.pdf`, 13쪽, 장마다 새 쪽 · 코드 블록 쪽 나눔 방지)
