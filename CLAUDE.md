# CLAUDE.md — 기말 프로젝트 작업 규칙

이 브랜치(기말 프로젝트 — 캠퍼스 카페 픽업 주문 서비스)에서 일하는 모든 Claude 세션에 적용한다.
작업 전에 `workflow.md`와 `기말프로젝트-cafe-pickup/PROJECT_SPEC.md`(§11 확정 사항 포함)를 먼저 읽는다.
과제 3 규칙(브랜치 `claude/assignment3-reading-log`의 CLAUDE.md)을 기말 프로젝트에 맞게 줄인 것이다.

## 근거 자료와 우선순위
1. 기말 프로젝트 최종 안내(제출 · requests.http 규칙 · 평가 기준) > 1차 안내(공통 필수 · 고유 기능) > PROJECT_SPEC.md
2. 강의록 1~14강(목록 `.claude/lectures.json`이 없으면 과제 3 브랜치의 것을 참고). 원본은 저장소에 올리지 않는다(저작권 문구).
3. 강의에 없는 개념 · 방식은 먼저 사용자에게 묻는다. 승인된 것만 PROJECT_SPEC.md §11에 기록하고 단순하게 구현한다.

## 규칙
1. **하드코딩 금지** — 포트 · 연결 문자열 · 세션 비밀값 · 시간대 한도 · 영업시간은 `.env` → `src/config.ts`. 허용 값 목록(역할 · 분류 · 상태)은 `src/types.ts` 한 곳.
2. **압축 시 인계** — 컨텍스트 압축을 알게 되면 즉시 ① workflow.md 갱신(완료 · 상태 · 다음 할 일) ② 커밋 · `git push -u origin "$(git branch --show-current)"` ③ `create_session`(source_url = `git remote get-url origin`, source_revision · outcome_branch = 현재 브랜치, prompt = "CLAUDE.md와 workflow.md를 읽고 '다음 할 일'부터 이어서 작업하라. 이전 세션 ID: <get_session으로 조회>") ④ 이 세션은 새 작업을 멈추고 사용자에게 알린다. 이 커밋 · 푸시 · 세션 생성은 사용자가 미리 지시한 것이다.
3. **웹 컨테이너에서 작업** — 설치 · 검사 · 실행 · 요청 테스트는 컨테이너에서 한다. 개발 확인은 로컬 PostgreSQL 16(`pg_ctlcluster 16 main start`), Supabase 확인은 GitHub Actions(`.github/workflows/final-supabase-check.yml`, secret `FINAL_DATABASE_URL`, 요청 파일 `.github/final-supabase-request.txt` 1번째 줄 = 사용자 동의 문장). 동의 없이 요청 파일을 만들거나 바꾸지 않는다. 연결 문자열 · 비밀번호는 채팅으로 받지 않는다.
4. **reset은 사용자 동의가 있어야** — Prisma가 AI 실행을 감지하면 `migrate reset`을 막는다. 동의가 없으면 빈 로컬 DB를 새로 만들어 `migrate deploy` → `db seed`로 같은 초기 상태를 만든다.
5. **제출물** — 프로젝트 폴더를 zip(`김세창_60221303_고급웹final.zip`), `node_modules` · `.env` · `src/generated` 제외. 필수: package.json · package-lock.json · tsconfig.json · prisma.config.ts · prisma/(schema · migrations · seed.ts) · .env.example · requests.http · public/.
6. **requests.http** — 최종 안내 5쪽 표의 01~15 순서 + 16~ 고유 기능(정상 · 거부). 제목 `### 번호. 설명 → 상태 코드`. `npm run reset` 직후 순서대로 실행해 모두 일치해야 한다. 날짜는 채점일과 무관하게 먼 미래로 고정.
7. **한국어로 대화**한다. 코드 · 경로 · 오류 원문은 원래 표기.
