# 캠퍼스 카페 픽업 주문 서비스 — 프로젝트 명세

> 고급웹프로그래밍(명지대 융합소프트웨어학부) 기말 개인 프로젝트 · 작성자 60221303 김세창
> 원본: 프로젝트 제안서 PDF (2026-11-16 제출본) · 이 문서는 제안서를 구현용 명세로 옮긴 것

## 0. 읽는 법

- **MUST**: 과제 필수 요건(「기말프로젝트 안내-1차」) 또는 제안서에 적은 내용. 바꾸지 않는다.
- **DRAFT**: 제안서를 구현하기 위해 이 문서에서 정한 설계안. 더 나은 방법이 있으면 바꿔도 된다.
- **TBD**: 아직 정하지 않은 값. 구현 전에 사용자에게 확인한다(§10).
- 요구사항은 `R-*`, 고유 기능은 `U-*` ID로 참조한다.

## 1. 개요

| 항목 | 내용 |
|---|---|
| 서비스 | 교내 카페 이용 학생이 메뉴를 미리 주문하고 픽업 시각을 정해 대기 없이 받아 가는 웹 서비스 |
| 사용자 역할 | `CUSTOMER`(손님·학생): 메뉴 검색, 주문, 내 주문 확인·수정·취소 / `OWNER`(점주): 메뉴 관리, 주문 상태 변경 |
| 일정 | 12주차 최종 상세 안내 → 15주차 제출·발표. 12주차 안내에 새 요건이 있으면 이 문서에 반영 |

## 2. 기술 스택과 코드 규칙 (MUST — 강의 기준)

- Node.js 24 LTS · TypeScript (`strict: true`, **`any` 사용 0회**) · ESM (`"type": "module"`)
- 상대 import는 `.js` 확장자까지 작성: `import x from './routes/menuRouter.js'`
- Express 5 — Express 4 문법(`require`, `app.get('*')`, `bodyParser`) 금지. async 핸들러 오류는 Express 5가 에러 핸들러로 자동 전달
- Prisma 7 + `@prisma/adapter-pg` + `pg` · Supabase PostgreSQL (**Session pooler** 연결 문자열, 무료 플랜)
  - `migrate dev` 후 `generate`를 반드시 따로 실행 (Prisma 7은 자동 generate 없음)
  - 스키마 변경은 마이그레이션으로만 진행 (`db push`, Table Editor 직접 수정 금지)
- 인증: 회원가입·로그인·로그아웃, 비밀번호 해시 저장(bcrypt), 세션(express-session) 유지. 안내문에 Passport가 관련 강의로 적혀 있음 → 해당 강의 내용에 맞출 것 (TBD-5)
- 환경 변수: `.env` (Git 제외) + `.env.example` 공유, `src/config.ts`에서 서버 시작 시 필수값 검증
  - `PORT`, `SESSION_SECRET`, `DATABASE_URL` (+ §7 설정값)
- 화면: `public/`의 HTML·CSS·JavaScript를 `express.static`으로 제공, 모든 데이터는 `fetch`로 API 호출 (same origin, CORS 불필요). React 비필수
- 미들웨어 장착 순서: `morgan` → `express.static` → `express.json` → (`urlencoded`) → `session` → Router → 404 → 에러 핸들러
- 응답 규칙: 한 요청에 응답 1회, 분기에서 응답 후 `return`. 분리한 핸들러는 `RequestHandler<P, ResBody, ReqBody, ReqQuery>`로 타입 지정
- scripts:
  ```json
  "dev": "tsx watch --env-file=.env src/app.ts",
  "check": "tsc --noEmit",
  "build": "tsc",
  "start": "node --env-file=.env dist/app.js"
  ```

## 3. 폴더 구조 (DRAFT — 9~11강 구조 기준)

```
prisma/schema.prisma · prisma/migrations/
prisma.config.ts                # process.loadEnvFile('.env'), datasource url
public/                         # 화면 (§8)
src/
  app.ts                        # 미들웨어 · Router 장착만
  config.ts · db.ts             # 환경 변수 검증 · PrismaClient 1개 생성·공유
  routes/        authRouter.ts · menuRouter.ts · orderRouter.ts
  controllers/   authController.ts · menuController.ts · orderController.ts
  stores/        userStore.ts · menuStore.ts · orderStore.ts   # Prisma 접근 전담
  middlewares/   requireLogin.ts · requireRole.ts · validate*.ts · errorHandlers.ts
  types/session.d.ts            # SessionData 확장 (userId, role)
  generated/prisma/             # generate 결과 (Git 제외)
requests.http
```

의존 방향: `app → Router → Controller → Store → db`. 역방향 import 금지. Store는 HTTP를 모르고 데이터·`null`·`boolean`만 반환, 상태 코드는 Controller가 결정.

## 4. 데이터 모델

### 4.1 엔티티 (MUST — 제안서 항목 2)

| 데이터 | 주요 항목 |
|---|---|
| 사용자 User | 이메일(고유), 비밀번호(해시), 이름, 역할(손님/점주) |
| 메뉴 Menu | 이름, 분류(커피·차·음료·디저트), 가격, 설명, 판매 여부 |
| 주문 Order | 픽업 시각, 상태(접수·제조 중·픽업 대기·완료·취소), 총 금액, 요청 사항, 주문 일시 |
| 주문 항목 OrderItem | 수량, 주문 당시 단가 |

### 4.2 관계 (MUST — 제안서 항목 3)

- 손님 1명 → 주문 여러 건 (User 1:N Order)
- 점주 1명 → 메뉴 여러 개 (User 1:N Menu)
- 주문 ↔ 메뉴는 다대다. OrderItem이 둘을 연결하고 수량·주문 당시 단가를 기록 (Order N:M Menu)

### 4.3 Prisma 스키마 초안 (DRAFT)

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"   // url은 prisma.config.ts
}

enum Role         { CUSTOMER OWNER }
enum MenuCategory { COFFEE TEA BEVERAGE DESSERT }
enum OrderStatus  { RECEIVED PREPARING READY COMPLETED CANCELED }

model User {
  id           Int      @id @default(autoincrement())
  email        String   @unique
  passwordHash String   @map("password_hash")
  name         String
  role         Role     @default(CUSTOMER)
  createdAt    DateTime @default(now()) @map("created_at")
  orders       Order[]
  menus        Menu[]
  @@map("users")
}

model Menu {
  id          Int          @id @default(autoincrement())
  name        String
  category    MenuCategory
  price       Int                          // 원 단위 정수
  description String?
  isAvailable Boolean      @default(true) @map("is_available")
  ownerId     Int          @map("owner_id")
  owner       User         @relation(fields: [ownerId], references: [id])
  orderItems  OrderItem[]
  createdAt   DateTime     @default(now()) @map("created_at")
  @@map("menus")
}

model Order {
  id          Int         @id @default(autoincrement())
  pickupAt    DateTime    @map("pickup_at")      // 10분 단위로 정규화해 저장
  status      OrderStatus @default(RECEIVED)
  totalPrice  Int         @map("total_price")
  request     String?
  customerId  Int         @map("customer_id")
  customer    User        @relation(fields: [customerId], references: [id])
  items       OrderItem[]
  createdAt   DateTime    @default(now()) @map("created_at")
  @@index([pickupAt])
  @@map("orders")
}

model OrderItem {
  id        Int   @id @default(autoincrement())
  orderId   Int   @map("order_id")
  menuId    Int   @map("menu_id")
  quantity  Int
  unitPrice Int   @map("unit_price")             // 주문 당시 단가 (U-3)
  order     Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  menu      Menu  @relation(fields: [menuId], references: [id])
  @@unique([orderId, menuId])
  @@map("order_items")
}
```

주문 이력이 있는 메뉴는 삭제 시 외래키 오류가 날 수 있음 → 메뉴 삭제 정책은 TBD-3.

## 5. 기능 요구사항

### 5.1 공통 필수 기능 (MUST)

| ID | 영역 | 요구사항 |
|---|---|---|
| R-1 | 인증 | 회원가입·로그인·로그아웃. 비밀번호는 해시로 저장. 로그인 상태는 세션 유지 |
| R-2 | 데이터 처리 | **주문** 등록·조회(내 목록·상세)·수정(픽업 시각·요청 사항·메뉴별 수량)·삭제(취소) |
| R-3 | 데이터 처리 | **메뉴** 등록·조회·수정·삭제 (점주) |
| R-4 | 검색·필터 | 메뉴 이름 검색 + 분류 필터 / 주문 상태별·날짜별 필터 |
| R-5 | 권한 | 주문은 작성한 손님 본인만, 메뉴는 등록한 점주 본인만 수정·삭제. 점주 전용 기능은 `OWNER`만 접근 |
| R-6 | 서버 구조 | auth·menu·order를 Router / Controller로 분리 |
| R-7 | 검증·오류 | 입력 검증(수량은 1 이상의 정수, 픽업 시각 형식, 필수값) + 에러 처리 미들웨어 |
| R-8 | 화면 | 로그인·목록·상세·등록(수정) 포함 4개 이상, fetch로 요청·표시 |

### 5.2 고유 기능 (MUST — 제안서 고유 기능 3개)

**U-1 픽업 시간대별 주문 수 제한**
- 픽업 시각은 10분 단위 시간대. 시간대당 최대 주문 수 `MAX_ORDERS_PER_SLOT`(제안서 예시 5, TBD-1)
- 주문 등록 · 픽업 시각 변경 시, 같은 시간대의 `CANCELED` 아닌 주문 수 ≥ 한도이면 거부(409)
- 현재 시각 이전, 영업시간(`OPEN_TIME`~`CLOSE_TIME`, TBD-2) 밖이면 거부(400)
- 구현: 개수 확인과 주문 생성을 `prisma.$transaction` 안에서 처리해 동시 요청 초과를 줄인다

**U-2 주문 상태 단계 변경 + 상태별 수정·취소 제한**
- 점주만 상태 변경. 허용 전이는 다음 단계 하나뿐:
  `RECEIVED → PREPARING → READY → COMPLETED`. 건너뛰기·되돌리기는 409
- 손님의 수정·취소는 `RECEIVED`일 때만 허용, 그 외 409
- 이미 `CANCELED`/`COMPLETED`인 주문은 상태 변경 불가(409)

**U-3 판매 중지 메뉴 주문 차단 + 금액 자동 계산**
- `isAvailable = false` 메뉴가 담긴 주문 등록·수정은 거부(409)
- 총 금액은 서버가 `Σ(unitPrice × quantity)`로 계산. 클라이언트가 보낸 금액은 무시
- `unitPrice`에 주문 시점 메뉴 가격을 복사 저장 → 이후 메뉴 가격이 바뀌어도 기존 주문 금액 유지
- 주문 수정으로 메뉴·수량이 바뀌면 그 시점 가격으로 다시 계산

## 6. API 명세 (DRAFT)

인증 열: `-` 누구나 · `L` 로그인 · `C` 손님 · `O` 점주 · `본인` 작성자 본인.
공통 오류: 400 입력 오류 · 401 로그인 필요 · 403 권한 없음 · 404 없음 · 409 규칙 위반(U-1~U-3) · 500 서버 오류.

| Method | Path | 인증 | 설명 | 성공 |
|---|---|---|---|---|
| POST | `/auth/signup` | - | 회원가입 (email 중복 409) | 201 |
| POST | `/auth/login` | - | 로그인, 세션에 `userId`·`role` 저장 | 200 |
| POST | `/auth/logout` | L | 세션 삭제 + 쿠키 삭제 | 200 |
| GET | `/auth/me` | L | 내 정보 | 200 |
| GET | `/menus?keyword=&category=` | - | 메뉴 목록 (R-4, 이름 부분 일치) | 200 |
| GET | `/menus/:id` | - | 메뉴 상세 | 200 |
| POST | `/menus` | O | 메뉴 등록 | 201 |
| PATCH | `/menus/:id` | O·본인 | 메뉴 수정 (판매 여부 포함) | 200 |
| DELETE | `/menus/:id` | O·본인 | 메뉴 삭제 (TBD-3) | 204 |
| GET | `/orders?status=&date=` | L | 손님: 내 주문 / 점주: 전체 주문 (R-4) | 200 |
| GET | `/orders/:id` | L | 주문 상세 (손님은 본인 주문만) | 200 |
| POST | `/orders` | C | 주문 등록 `{ pickupAt, request?, items: [{ menuId, quantity }] }` (U-1, U-3) | 201 |
| PATCH | `/orders/:id` | C·본인 | 주문 수정 (U-1, U-2, U-3) | 200 |
| DELETE | `/orders/:id` | C·본인 | 주문 취소 (U-2, TBD-4) | 204 |
| PATCH | `/orders/:id/status` | O | 상태를 다음 단계로 변경 (U-2) | 200 |

- 라우트 선언 순서: 고정 경로를 `/:id`보다 먼저
- `:id`는 1 이상의 정수인지 검증 (실패 400)
- Prisma `P2025`(대상 없음)는 Store에서 `null`/`false`로 바꿔 Controller가 404 처리
- 에러 핸들러는 Prisma 오류에 대해 내부 메시지 대신 `{ message, code }`만 응답

## 7. 설정값 (config.ts)

| 키 | 의미 | 값 |
|---|---|---|
| `MAX_ORDERS_PER_SLOT` | 시간대당 최대 주문 수 | 5 (TBD-1) |
| `SLOT_MINUTES` | 시간대 단위 | 10 |
| `OPEN_TIME` / `CLOSE_TIME` | 영업시간 | TBD-2 |

## 8. 화면 (MUST — 제안서 항목 5)

| 화면 | 역할 | 사용 API |
|---|---|---|
| 로그인 · 회원가입 | 전체 | `/auth/*` |
| 메뉴 목록 | 전체 | `GET /menus` (검색·분류 필터) |
| 메뉴 상세 · 주문하기 | 손님 | `GET /menus/:id`, `POST /orders` |
| 내 주문 목록 | 손님 | `GET /orders` (상태·날짜 필터) |
| 주문 상세 · 수정 | 손님 | `GET/PATCH/DELETE /orders/:id` |
| 점주 주문 관리 | 점주 | `GET /orders`, `PATCH /orders/:id/status` |
| 점주 메뉴 등록 · 수정 | 점주 | `POST /menus`, `PATCH/DELETE /menus/:id` |

## 9. 완료 기준

- `npm run check` 오류 0개, `any` 0개
- `requests.http`에 아래 시나리오를 두고 기대 코드 확인
  - 회원가입 201 / 중복 이메일 409 / 로그인 200 / 로그인 전 주문 401
  - 메뉴 검색·필터 200 / 손님의 메뉴 등록 403 / 다른 점주의 메뉴 수정 403
  - 주문 등록 201 + 총 금액 서버 계산 확인 / 수량 0 → 400 / 과거 시각 → 400
  - 같은 시간대 한도 초과 → 409 (U-1)
  - 판매 중지 메뉴 주문 → 409 (U-3) / 메뉴 가격 변경 후 기존 주문 금액 유지 (U-3)
  - 상태 순차 변경 200 / 단계 건너뛰기 409 / 제조 중 주문 수정·취소 409 (U-2)
  - 남의 주문 수정 403 / 없는 id 404 / 없는 경로 404
- 서버 재시작 후에도 메뉴·주문 데이터 유지 (Prisma Studio 또는 Table Editor로 확인)

## 10. 미결 사항 (구현 전 확인)

- **TBD-1** 시간대당 주문 한도 값 (제안서 예시: 5건)
- **TBD-2** 영업시간
- **TBD-3** 주문 이력이 있는 메뉴 삭제 방식: 삭제 차단(409) / 판매 중지로 대체 / 실제 삭제
- **TBD-4** 주문 취소: 행 삭제(hard delete) vs 상태를 `CANCELED`로 변경(soft). 시간대 계산은 `CANCELED` 제외가 전제
- **TBD-5** 인증 구현 방식: 12주차 이후 강의(Passport)·12주차 최종 상세 안내에 맞춰 확정
- 점주 계정 생성 방법 (회원가입 시 역할 선택 / seed 데이터 / 관리자 지정)

## 11. 확정 사항 (2026-12-05 — 최종 안내 · 13 · 14강 · 사용자 결정 반영)

이 절이 앞 절과 다르면 이 절을 따른다.

### 11.1 미결 사항 결정
| 항목 | 결정 |
|---|---|
| TBD-1 시간대당 한도 | `MAX_ORDERS_PER_SLOT=5` |
| TBD-2 영업시간 | `OPEN_TIME=09:00` ~ `CLOSE_TIME=22:00` (KST, 2026-12-05 사용자 변경 — 처음 결정은 18:00, 시간대 시작 시각 기준) |
| TBD-3 주문 이력 있는 메뉴 삭제 | 삭제 차단 409(외래키 P2003). 판매 중지는 `PATCH /menus/:id { isAvailable: false }` |
| TBD-4 주문 취소 | 상태를 `CANCELED`로 변경, `DELETE /orders/:id` → 204. 시간대 개수는 CANCELED 제외 |
| TBD-5 인증 | 13강 Passport Local + bcrypt(`SALT_ROUNDS=10`). 세션에는 사용자 id만, `deserializeUser`가 `req.user` 복원 |
| 점주 계정 | `prisma/seed.ts`로 생성. 회원가입은 항상 `CUSTOMER` |

### 11.2 강의 범위에 맞춘 변경 (1~14강에 없음 → 사용자 승인)
- Prisma `enum` 대신 `String` + `src/types.ts`의 검사 함수(과제 3 `isReadingStatus` 방식)
- `prisma.$transaction` 대신 "같은 시간대 개수 확인 → 등록". 동시 요청이 몰리면 한도를 넘을 수 있음(설명 문서에 한계로 기재)
- `@@index` 제외, `types/session.d.ts` 대신 `Express.User` 선언(13강)
- 점주 전용 기능은 13강 권한 정책 표 방식으로 `req.user.role` 확인(403)

### 11.3 최종 안내로 추가된 요건
- `prisma/seed.ts`(손님 A · B, 점주 2명, 메뉴, 주문 — 비밀번호 bcrypt 해시) + scripts `"reset": "prisma migrate reset --force && prisma db seed"`, `"postinstall": "prisma generate"`
- `requests.http` — 최종 안내 5쪽 01~15 + 16~ 고유 기능(정상 · 거부), 제목 `### 번호. 설명 → 상태 코드`, 날짜는 먼 미래(2030년)로 고정
- `.env.example`에 모든 변수(PORT · SESSION_SECRET · DATABASE_URL · MAX_ORDERS_PER_SLOT · SLOT_MINUTES · OPEN_TIME · CLOSE_TIME · UTC_OFFSET_HOURS)
- 제출: `김세창_60221303_고급웹final.zip`(node_modules · .env · src/generated 제외) + `김세창_60221303_고급웹final.pdf`(설명 문서 6항목)
- 화면 · 동작 흐름도는 14강 66쪽 형식, 핵심 기능별 의미 있는 주석
