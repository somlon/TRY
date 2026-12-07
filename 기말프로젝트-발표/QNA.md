# 기말 프로젝트 질의응답(Q&A) — 난이도별 정리

> 캠퍼스 카페 픽업 주문 서비스 · 김세창 60221303 · 발표 12/8(화) 질의응답 1분 대비
> 답변 요령(최종 안내 12쪽): **파일과 함수 이름 → 판단 조건 → 응답 상태 코드** 순서로 말하고, 코드 화면을 열어 보여 준다.

**구성**
- 1~14강과 고유 기능마다 **기초 · 중급 · 심화** 질문을 하나씩 두었습니다(총 45개).
- 순서는 기초(1장) → 중급(2장) → 심화(3장)이고, 각 장 안에서는 강의 순서입니다.

| 난이도 | 기준 |
|---|---|
| 기초 | 개념과 용어. 무엇을 썼는지 한두 문장으로 답할 수 있는 질문 |
| 중급 | 코드의 위치와 동작. 어느 파일 · 함수에서 어떻게 처리하는지 |
| 심화 | 이유 · 판단 조건 · 예외 상황. 왜 그렇게 했는지, 다르게 하면 어떻게 되는지 |

**자료 출처**
- 강의 원본(1~14강)은 이 문서를 만든 세션에 없었습니다. 강의 주제는 아래 두 자료에서 가져왔습니다.
  - 과제 3 브랜치의 강의 목록 `.claude/lectures.json`: 1~12강 제목과 주제
  - 이전 세션이 강의 원본을 보고 작성한 `기말프로젝트-발표준비.md`: 13 · 14강 주제 포함
- 질문 범위와 답변 요령은 「기말 프로젝트 최종 안내」 8 · 12쪽을 따랐습니다.
- 코드는 모두 제출 zip의 실제 파일에서 그대로 가져왔고, `파일:줄번호`를 붙였습니다.

**강의별 질문 번호**

| 강의 | 주제 | 기초 | 중급 | 심화 |
|---|---|---|---|---|
| 1강 | 노드 입문 · ESM · npm | Q1 | Q16 | Q31 |
| 2강 | TypeScript 기초 I | Q2 | Q17 | Q32 |
| 3강 | 비동기 | Q3 | Q18 | Q33 |
| 4강 | TypeScript 기초 II | Q4 | Q19 | Q34 |
| 5강 | 프로젝트 관리 · 환경 변수 | Q5 | Q20 | Q35 |
| 6강 | HTTP 서버 · 상태 코드 | Q6 | Q21 | Q36 |
| 7강 | Express 시작 | Q7 | Q22 | Q37 |
| 8강 | 미들웨어 · 에러 처리 | Q8 | Q23 | Q38 |
| 9강 | Router · Controller · Store | Q9 | Q24 | Q39 |
| 10강 | 쿠키 · 세션 | Q10 | Q25 | Q40 |
| 11강 | Prisma · Supabase | Q11 | Q26 | Q41 |
| 12강 | Prisma CRUD · 관계 | Q12 | Q27 | Q42 |
| 13강 | 인증 · 인가 | Q13 | Q28 | Q43 |
| 14강 | 프론트엔드 연동 | Q14 | Q29 | Q44 |
| 고유 기능 | U-1 ~ U-3 | Q15 | Q30 | Q45 |

---

# 1장. 기초 — 개념과 용어

**Q1. [1강] Node.js는 이 프로젝트에서 무슨 역할을 하나요?**
A. 브라우저 밖에서 JavaScript(TypeScript)를 실행하는 환경입니다. Express 서버 `src/app.ts`를 실행하고, 이 서버가 API와 화면 파일을 함께 제공합니다.
`src/app.ts:34`
```ts
app.listen(config.PORT, () => {
  console.log(`http://localhost:${config.PORT}에서 대기 중`);
});
```

**Q2. [2강] `any`를 쓰지 않고 대신 무엇을 썼나요?**
A. `any`를 쓰면 그 값의 타입 검사가 꺼집니다. 형태를 알 수 없는 요청 본문은 `unknown`으로 받고, Controller에서 확인한 뒤 사용합니다. 코드 전체에 `any`는 0회입니다.
`src/types.ts:43`
```ts
export interface MenuBody {
  name?: unknown; category?: unknown; price?: unknown; description?: unknown; isAvailable?: unknown;
}
```

**Q3. [3강] 왜 async/await를 썼나요?**
A. DB 요청(Prisma)이 Promise를 반환하기 때문입니다. 결과를 받아야 다음 검사나 응답을 할 수 있으므로 Controller를 `async`로 만들고 `await`로 기다립니다.
`src/controllers/orderController.ts:130`
```ts
  const order = await orderStore.findById(Number(req.params.id));
  if (!order) {
    res.status(404).json({ message: '주문 없음' });
    return;
  }
```

**Q4. [4강] 역할 · 메뉴 분류 · 주문 상태는 어떻게 정의했나요?**
A. 리터럴 유니언 타입으로 `src/types.ts` 한 곳에만 정의했습니다. 허용 값을 한 곳에서 관리하므로 오타가 있으면 타입 검사에서 걸립니다.
`src/types.ts:3`
```ts
export type Role = 'CUSTOMER' | 'OWNER';
export type MenuCategory = 'COFFEE' | 'TEA' | 'BEVERAGE' | 'DESSERT';
export type OrderStatus = 'RECEIVED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELED';
```

**Q5. [5강] `.env`와 `.env.example`의 차이는? 왜 `.env`는 제출하지 않나요?**
A. `.env`에는 DB 비밀번호와 세션 비밀값이 들어 있어 Git과 제출물에서 뺍니다. `.env.example`에는 변수 이름과 기본값만 두고 함께 제출합니다. 평가자는 이 이름대로 자기 `.env`를 만듭니다(최종 안내 3쪽).
`.env.example:3`
```bash
SESSION_SECRET=change-this-to-a-long-random-string
# Supabase → Connect → Session pooler 연결 문자열
DATABASE_URL=
```

**Q6. [6강] 상태 코드는 어디에 무엇을 썼나요?**
A. 조회 200, 등록 201, 취소 · 로그아웃 204, 입력 오류 400, 로그인 필요 401, 권한 없음 403, 대상 없음 404, 규칙 위반 409, 서버 오류 500입니다.
`src/controllers/orderController.ts:165`
```ts
  res.status(201).json(order);
```
`src/controllers/orderController.ts:229`
```ts
  res.sendStatus(204);
```

**Q7. [7강] JSON 본문은 어떻게 읽나요?**
A. `app.use(express.json())`이 JSON 본문을 해석해 `req.body`에 넣습니다. 이것이 없으면 `req.body`가 undefined가 되어 모든 등록 요청이 400이 됩니다.
`src/app.ts:19`
```ts
app.use(express.json());                         // JSON 본문
```

**Q8. [8강] 미들웨어는 어떤 순서로 등록했나요?**
A. 요청 로그 → 화면 파일 → JSON 해석 → 세션 → Passport → Router → 404 → 에러 처리 순서입니다. 등록 순서가 곧 실행 순서입니다.
`src/app.ts:17`
```ts
app.use(morgan('dev'));                          // 요청 로그
app.use(express.static(publicDir));              // 화면(HTML · CSS · JS)
app.use(express.json());                         // JSON 본문
app.use(session({                                // 세션 — 로그인 상태 유지
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.initialize());                  // Passport 준비
app.use(passport.session());                     // 세션의 사용자 id로 req.user 복원

app.use('/auth', authRouter);
app.use('/menus', menuRouter);
app.use('/orders', orderRouter);
app.use(notFound);                               // 404
app.use(errorHandler);                           // 에러 처리 — 맨 마지막
```

**Q9. [9강] Router · Controller · Store는 각각 무엇을 하나요?**
A. Router는 경로와 미들웨어를 연결하고, Controller는 입력 검증 · 규칙 확인 · 상태 코드 결정을, Store는 DB 접근만 맡습니다. `app.ts`는 기능별 Router를 경로에 장착합니다.
`src/app.ts:28`
```ts
app.use('/auth', authRouter);
app.use('/menus', menuRouter);
app.use('/orders', orderRouter);
```

**Q10. [10강] 세션과 쿠키는 어떻게 함께 동작하나요?**
A. 서버는 로그인 정보를 세션 저장소에 두고, 브라우저에는 세션 ID만 쿠키(`connect.sid`)로 줍니다. 이후 요청마다 브라우저가 쿠키를 보내면 서버가 해당 세션을 찾습니다.
`src/app.ts:20`
```ts
app.use(session({                                // 세션 — 로그인 상태 유지
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));
```

**Q11. [11강] PostgreSQL · Supabase · Prisma는 각각 무엇인가요?**
A. PostgreSQL은 데이터베이스, Supabase는 그 DB를 제공하는 서비스, Prisma는 TypeScript 코드로 DB에 질의하는 ORM입니다. 연결은 IPv4를 지원하는 Session pooler 연결 문자열로 하고, PrismaClient는 서버 전체에서 하나만 만들어 공유합니다.
`src/db.ts:7`
```ts
const adapter = new PrismaPg({ connectionString: config.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
```

**Q12. [12강] 데이터 모델 4개는 서로 어떤 관계인가요?**
A. User 1:N Order(손님의 주문), User 1:N Menu(점주의 메뉴), Order 1:N OrderItem, Menu 1:N OrderItem입니다. Order와 Menu는 OrderItem을 통한 N:M입니다.
`prisma/schema.prisma:57`
```prisma
model OrderItem {
  id        Int   @id @default(autoincrement())
  orderId   Int   @map("order_id")
  menuId    Int   @map("menu_id")
  quantity  Int
  unitPrice Int   @map("unit_price")             // 주문 당시 단가 — 메뉴 가격이 바뀌어도 유지 (U-3)
  order     Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  menu      Menu  @relation(fields: [menuId], references: [id])

  @@unique([orderId, menuId])                    // 한 주문에 같은 메뉴는 한 줄
  @@map("order_items")
}
```

**Q13. [13강] 비밀번호는 어떻게 저장하나요?**
A. 평문이 아니라 `bcrypt.hash`(비용 인자 10)로 만든 해시만 저장합니다. 해시는 되돌릴 수 없어 DB가 유출돼도 원래 비밀번호를 알 수 없습니다. 회원가입은 항상 손님(CUSTOMER)으로 만듭니다.
`src/controllers/authController.ts:39`
```ts
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userStore.create({ email, passwordHash, name, role: 'CUSTOMER' });
```

**Q14. [14강] 화면은 어떻게 제공하나요? CORS 설정이 필요 없는 이유는?**
A. `express.static`으로 `public/`의 HTML · CSS · JS를 같은 서버가 제공합니다. 화면과 API가 같은 출처라 CORS가 필요 없고, 세션 쿠키도 자동으로 전송됩니다.
`src/app.ts:18`
```ts
app.use(express.static(publicDir));              // 화면(HTML · CSS · JS)
```

**Q15. [고유 기능] 세 가지 고유 기능을 한 문장씩 설명하면?**
A. U-1은 10분 단위 픽업 시간대마다 주문을 5건까지만 받습니다. U-2는 주문 상태를 접수 → 제조 중 → 픽업 대기 → 완료 순서로만 바꾸고, 제조가 시작되면 손님의 수정 · 취소를 막습니다. U-3은 판매 중지 메뉴 주문을 막고, 총 금액을 서버가 계산합니다. 세 기능 모두 `src/controllers/orderController.ts`에 있습니다.
`src/controllers/orderController.ts:2`
```ts
// 고유 기능: U-1 픽업 시간대별 주문 수 제한 · U-2 상태 단계 변경과 수정 · 취소 제한 · U-3 판매 중지 차단과 금액 자동 계산
```

---

# 2장. 중급 — 코드의 위치와 동작

**Q16. [1강] `"type": "module"`과 import 경로 끝의 `.js`는 왜 필요한가요?**
A. `"type": "module"`은 ESM(import/export)을 쓰겠다는 선언입니다. TypeScript 파일이어도 실행 시점에는 `.js` 기준으로 모듈을 찾기 때문에, 상대 경로 import에 `.js`까지 적습니다.
`package.json:5`
```json
  "type": "module",
```
`src/app.ts:9`
```ts
import authRouter from './routes/authRouter.js';
import menuRouter from './routes/menuRouter.js';
import orderRouter from './routes/orderRouter.js';
```

**Q17. [2강] `?.`와 `??`는 어디에 썼나요?**
A. `??`는 값이 `undefined` · `null`일 때 기본값을 줍니다. 환경 변수가 없을 때 기본값을 쓰는 데 사용했습니다. `?.`는 앞의 값이 없을 수 있을 때 안전하게 속성에 접근합니다. 본문이 없는 요청에서 `req.body?.status`처럼 썼습니다.
`src/config.ts:11`
```ts
const MAX_ORDERS_PER_SLOT = Number(process.env.MAX_ORDERS_PER_SLOT ?? 5);
const SLOT_MINUTES = Number(process.env.SLOT_MINUTES ?? 10);
```
`src/controllers/orderController.ts:236`
```ts
  const next = req.body?.status;
```

**Q18. [3강] 오류를 받을 때 타입은 어떻게 다루나요?**
A. 잡힌 오류는 무엇이든 될 수 있으므로 `unknown`으로 받습니다. `isPrismaError`는 `instanceof`로 Prisma 오류인지 확인한 뒤 오류 코드를 비교합니다.
`src/stores/prismaError.ts:5`
```ts
export function isPrismaError(err: unknown, code: string): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}
```

**Q19. [4강] DB에는 String으로 저장하는데 허용 값은 어떻게 검사하나요?**
A. 타입 가드 함수(`value is MenuCategory`)로 검사합니다. true면 그 뒤로 TypeScript가 값을 `MenuCategory`로 좁혀 줍니다. 허용 값이 아니면 Controller가 400으로 응답합니다.
`src/types.ts:8`
```ts
export function isMenuCategory(value: unknown): value is MenuCategory {
  return value === 'COFFEE' || value === 'TEA' || value === 'BEVERAGE' || value === 'DESSERT';
}
```
`src/controllers/menuController.ts:40`
```ts
    if (!isMenuCategory(category)) {
      res.status(400).json({ message: 'category는 COFFEE · TEA · BEVERAGE · DESSERT 중 하나' });
      return;
    }
```

**Q20. [5강] 환경 변수는 어디서 읽고 어떻게 검증하나요?**
A. `src/config.ts`에서 `process.env`로 읽습니다. `SESSION_SECRET`이나 `DATABASE_URL`이 없으면 서버를 시작하지 않고 오류를 냅니다. 포트 · 비밀값 · 시간대 한도 · 영업시간을 코드에 직접 적지 않고 모두 여기서 가져옵니다.
`src/config.ts:3`
```ts
const SESSION_SECRET = process.env.SESSION_SECRET;
const DATABASE_URL = process.env.DATABASE_URL;

if (!SESSION_SECRET || !DATABASE_URL) {
  throw new Error('.env에 SESSION_SECRET · DATABASE_URL 필요');
}
```

**Q21. [6강] URL과 메서드는 어떤 규칙으로 정했나요?**
A. 자원은 명사(`/orders`, `/menus`), 행위는 메서드(GET 조회 · POST 등록 · PATCH 수정 · DELETE 삭제)로 표현했습니다. 점주의 상태 변경은 하위 자원 `/orders/:id/status`로 분리하고 점주만 허용했습니다.
`src/routes/orderRouter.ts:11`
```ts
router.get('/', order.list);                    // 손님: 내 주문 / 점주: 전체 주문
router.get('/:id', validateId, order.getById);
router.post('/', requireRole('CUSTOMER'), order.create);
router.patch('/:id', requireRole('CUSTOMER'), validateId, order.update);
router.delete('/:id', requireRole('CUSTOMER'), validateId, order.cancel);
router.patch('/:id/status', requireRole('OWNER'), validateId, order.changeStatus);
```

**Q22. [7강] 응답한 뒤 `return`을 쓰는 이유는?**
A. 한 요청에는 응답을 한 번만 보낼 수 있습니다. 검사에 걸려 응답했으면 `return`으로 함수를 끝내야 아래 코드가 두 번째 응답을 보내지 않습니다.
`src/controllers/orderController.ts:148`
```ts
  if (pickupAt === null || items === null || typeof request !== 'string') {
    res.status(400).json({ message: 'pickupAt(ISO 시각) · items(메뉴 id와 1 이상 정수 수량) · request(문자열)를 확인하세요' });
    return;
  }
```

**Q23. [8강] 없는 경로와 잘못된 JSON 본문은 어디서 처리하나요?**
A. 어떤 Router도 응답하지 않은 요청은 `notFound`가 404로 응답합니다(requests.http 40). `express.json()`이 본문 해석에 실패하면 `SyntaxError`가 에러 핸들러로 와서 400이 됩니다.
`src/middlewares/errorHandlers.ts:16`
```ts
export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: `Cannot ${req.method} ${req.path}` });
};
```
`src/middlewares/errorHandlers.ts:29`
```ts
  if (err instanceof SyntaxError) {
    res.status(400).json({ message: '잘못된 JSON 본문' });
    return;
  }
```

**Q24. [9강] Router 단위로 미들웨어를 장착한 예는?**
A. 주문 Router는 `router.use(requireLogin)`으로 모든 주문 요청에 로그인을 요구합니다. 메뉴 Router는 조회는 누구나, 등록 · 수정 · 삭제에만 `ownerOnly`(로그인 → 점주 확인)를 붙였습니다. `:id`가 있는 경로에는 `validateId`를 붙여 숫자가 아니면 400으로 막습니다.
`src/routes/orderRouter.ts:9`
```ts
router.use(requireLogin);                       // 이 Router의 모든 요청 — 로그인하지 않았으면 401
```
`src/routes/menuRouter.ts:8`
```ts
const ownerOnly = [requireLogin, requireRole('OWNER')];   // 401 → 403 순서
```

**Q25. [10강] 세션 옵션 `secret`, `resave`, `saveUninitialized`는 각각 무엇인가요?**
A. `secret`은 세션 쿠키 서명에 쓰는 비밀값으로 `.env`의 `SESSION_SECRET`에서 옵니다. `resave: false`는 바뀐 내용이 없으면 세션을 다시 저장하지 않고, `saveUninitialized: false`는 로그인하지 않은 빈 세션을 만들지 않습니다.
`src/app.ts:20`
```ts
app.use(session({                                // 세션 — 로그인 상태 유지
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));
```

**Q26. [11강] 메뉴 검색과 분류 필터는 어떻게 구현했나요?**
A. where를 빈 객체로 시작해 전달된 조건만 추가합니다. 이름은 `contains` + `mode: 'insensitive'`로 대소문자 없이 부분 일치, 분류는 같은 값 조건입니다.
`src/stores/menuStore.ts:8`
```ts
export function findAll(options: MenuListOptions) {
  const where: Prisma.MenuWhereInput = {};
  if (options.keyword !== undefined) where.name = { contains: options.keyword, mode: 'insensitive' };
  if (options.category !== undefined) where.category = options.category;
  return prisma.menu.findMany({
    where,
    orderBy: { id: 'asc' },
    include: { owner: { select: { id: true, name: true } } },
  });
}
```

**Q27. [12강] `include`와 `select`는 어떻게 나눠 썼나요?**
A. 주문 응답에는 항목 · 메뉴 이름 · 손님 이름을 `include`로 함께 가져옵니다. 사용자 정보는 `select`로 필요한 필드만 골라 `passwordHash`가 응답에 나가지 않게 합니다.
`src/stores/orderStore.ts:8`
```ts
const orderInclude = {
  items: { orderBy: { id: 'asc' }, include: { menu: { select: { id: true, name: true, category: true } } } },
  customer: { select: { id: true, name: true } },
} as const;
```
`src/stores/userStore.ts:6`
```ts
const publicFields = { id: true, email: true, name: true, role: true } as const;
```

**Q28. [13강] 401과 403은 어떻게 다르고, 어디서 판단하나요?**
A. 401은 누구인지 모르는 경우(로그인 안 함)로 `requireLogin`이 판단합니다. 403은 누구인지 알지만 권한이 없는 경우로, 손님이 메뉴를 등록하면 `requireRole('OWNER')`가 막습니다. Router에서 `requireLogin` 뒤에 붙이므로 401을 먼저 확인합니다.
`src/middlewares/auth.ts:6`
```ts
export const requireLogin: RequestHandler<{}> = (req, res, next) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ message: '로그인 필요' });
    return;
  }
  next();
};
```
`src/middlewares/auth.ts:16`
```ts
export function requireRole(role: Role): RequestHandler<{}> {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      res.status(403).json({ message: '권한 없음' });
      return;
    }
    next();
  };
}
```

**Q29. [14강] 화면은 서버 응답을 어떻게 처리하나요?**
A. 모든 화면은 `api.js`의 `api()`로 요청하고 `{ ok, status, data }`를 받습니다. 401이면 `redirectIf401`이 로그인 화면으로 보내고, 400 · 403 · 409는 서버의 메시지를 화면에 보여 줍니다.
`public/js/api.js:25`
```js
export function redirectIf401(result) {
  if (result.status === 401) {
    location.href = '/login.html';
    return true;
  }
  return false;
}
```

**Q30. [고유 기능] U-2 상태 변경은 어디서 어떻게 판단하나요?**
A. `types.ts`의 `NEXT_STATUS` 표가 상태마다 다음 단계 하나를 정합니다. `changeStatus`는 요청한 상태가 그 다음 단계가 아니면 409를 보냅니다. 건너뛰기 · 되돌리기 · 완료/취소된 주문 변경이 모두 409입니다.
`src/types.ts:18`
```ts
export const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  RECEIVED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'COMPLETED',
  COMPLETED: null,
  CANCELED: null,
};
```
`src/controllers/orderController.ts:243`
```ts
  const allowed = isOrderStatus(order.status) ? NEXT_STATUS[order.status] : null;
  if (allowed === null) {
    res.status(409).json({ message: `${order.status} 상태의 주문은 바꿀 수 없습니다` });
    return;
  }
  if (next !== allowed) {
    res.status(409).json({ message: `다음 단계(${allowed})로만 변경할 수 있습니다` });
    return;
  }
```

---

# 3장. 심화 — 이유 · 판단 조건 · 예외 상황

**Q31. [1강] `npm install`만 했는데 Prisma Client가 생기는 이유는? `src/generated`는 왜 제출하지 않나요?**
A. `postinstall` 스크립트가 `npm install` 직후 `prisma generate`를 자동 실행합니다. Prisma 7은 Client를 자동으로 만들지 않기 때문입니다. `src/generated`는 이렇게 언제든 다시 만들 수 있는 결과물이라 제출하지 않습니다(최종 안내 3쪽). 이 과정에서 `prisma.config.ts`가 `.env`를 읽으므로, `.env`를 먼저 만들어야 설치가 끝까지 됩니다.
`package.json:7`
```json
    "postinstall": "prisma generate",
```
`prisma.config.ts:4`
```ts
process.loadEnvFile('.env');
```

**Q32. [2강] tsx로 잘 실행되는데 `npm run check`가 따로 필요한 이유는?**
A. `tsx`는 타입 검사 없이 바로 실행합니다. 그래서 타입 오류가 있어도 서버가 뜹니다. `check`(`tsc --noEmit`)는 `strict` 설정으로 타입을 검사해, 실행 전에 잘못된 값 사용을 잡습니다. `noUncheckedIndexedAccess`도 켜서 배열 · 객체 접근 결과에 `undefined` 가능성까지 검사합니다.
`package.json:8`
```json
    "dev": "tsx watch --env-file=.env src/app.ts",
    "check": "tsc --noEmit",
```
`tsconfig.json:24`
```json
    "noUncheckedIndexedAccess": true,
```
`tsconfig.json:36`
```json
    "strict": true,
```

**Q33. [3강] `Promise.all`을 쓴 곳과 그 이유는?**
A. 메뉴 상세 화면에서 로그인 정보(`/auth/me`)와 메뉴 정보(`/menus/:id`)를 동시에 요청합니다. 두 요청이 서로의 결과를 기다릴 필요가 없어서, 차례로 보내는 것보다 빨리 화면을 그립니다. 둘 중 하나라도 거부되면 전체가 거부되지만, `api()`는 네트워크 오류도 `{ ok: false }`로 돌려주므로 화면이 멈추지 않습니다.
`public/js/menu.js:10`
```js
const [user, result] = await Promise.all([renderNav(), api('GET', `/menus/${id}`)]);   // 두 요청을 함께
```

**Q34. [4강] `NEXT_STATUS`의 타입을 `Record<OrderStatus, OrderStatus | null>`로 적은 이유는?**
A. 모든 주문 상태가 키로 빠짐없이 있어야 하고, 값은 다음 상태 하나 또는 `null`(더 이상 변경 불가)이어야 한다는 규칙을 타입으로 강제하기 위해서입니다. 상태를 하나 추가하고 표에 넣지 않으면 `npm run check`에서 오류가 납니다.
`src/types.ts:18`
```ts
export const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  RECEIVED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'COMPLETED',
  COMPLETED: null,
  CANCELED: null,
};
```

**Q35. [5강] `npm run reset`은 무엇을 하고, requests.http의 id가 항상 같은 이유는?**
A. `prisma migrate reset --force`로 DB를 비우고 migrations를 다시 적용한 뒤, `prisma db seed`로 `seed.ts`를 실행합니다. 시드가 한 건씩 순서대로 등록하므로 사용자 1~4 · 메뉴 1~8 · 주문 1~6이 항상 같은 id가 되고, requests.http가 이 id를 그대로 씁니다. 평가자도 reset 직후 01번부터 실행합니다(최종 안내 3 · 4쪽).
`package.json:12`
```json
    "reset": "prisma migrate reset --force && prisma db seed"
```
`prisma/seed.ts:2`
```ts
// 순서대로 한 건씩 등록하므로 id가 항상 같다: 사용자 1~4, 메뉴 1~8, 주문 1~6 (requests.http가 이 id를 사용)
```

**Q36. [6강] 400과 409는 어떻게 구분했나요?**
A. 400은 요청 자체가 잘못된 경우(형식 오류, 허용 값이 아닌 상태)입니다. 409는 요청 형식은 맞지만 현재 데이터와 충돌하는 경우(다음 단계가 아닌 상태로 변경, 시간대 가득, 판매 중지, 이메일 중복)입니다. 상태 변경에서는 허용 값인지 먼저 검사(400)하고, 현재 상태와 맞는지 나중에 검사(409)합니다.
`src/controllers/orderController.ts:234`
```ts
export const changeStatus: RequestHandler<IdParams, unknown, StatusBody | undefined> = async (req, res) => {
  const id = Number(req.params.id);
  const next = req.body?.status;
  if (!isOrderStatus(next)) {
    res.status(400).json({ message: 'status는 RECEIVED · PREPARING · READY · COMPLETED · CANCELED 중 하나' });
    return;
  }
  const order = await orderStore.findById(id);
  if (!order) { res.status(404).json({ message: '주문 없음' }); return; }
  const allowed = isOrderStatus(order.status) ? NEXT_STATUS[order.status] : null;
  if (allowed === null) {
    res.status(409).json({ message: `${order.status} 상태의 주문은 바꿀 수 없습니다` });
    return;
  }
  if (next !== allowed) {
    res.status(409).json({ message: `다음 단계(${allowed})로만 변경할 수 있습니다` });
    return;
  }
```

**Q37. [7강] `RequestHandler<IdParams, unknown, OrderBody | undefined>`의 제네릭과 `req.body ?? {}`는 왜 필요한가요?**
A. 제네릭은 순서대로 경로 매개변수 · 응답 본문 · 요청 본문 · 쿼리의 타입입니다. 본문 없이 요청이 올 수 있어 요청 본문 타입에 `| undefined`를 붙였고, 그래서 `req.body ?? {}`로 빈 객체를 기본값으로 둡니다. 이렇게 하면 본문이 없어도 오류 대신 400으로 응답합니다.
`src/controllers/orderController.ts:169`
```ts
export const update: RequestHandler<IdParams, unknown, OrderBody | undefined> = async (req, res) => {
  const id = Number(req.params.id);
  const body: OrderBody = req.body ?? {};
```

**Q38. [8강] Controller에 try/catch가 없는데 DB 오류는 어떻게 응답되나요?**
A. Express 5는 async 핸들러에서 난 오류를 자동으로 에러 핸들러에 넘깁니다. 에러 핸들러는 Prisma 오류 코드에 따라 고유 제약 위반(P2002)과 외래키 위반(P2003)은 409, 그 밖은 500으로 응답합니다. 오류 원문에는 테이블 · 질의 같은 내부 정보가 있어서 응답에는 코드만 담습니다.
`src/middlewares/errorHandlers.ts:20`
```ts
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // 응답을 이미 보내기 시작했으면 Express 기본 처리기에 넘김
  if (res.headersSent) {
    next(err);
    return;
  }
  console.error(err);

  // express.json()이 본문을 해석하지 못하면 SyntaxError → 클라이언트 잘못(400)
  if (err instanceof SyntaxError) {
    res.status(400).json({ message: '잘못된 JSON 본문' });
    return;
  }

  // Prisma 오류 — 응답에는 오류 코드만 전달(메시지 원문에는 테이블 · 질의 등 내부 정보가 있음)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {   // 고유 제약 위반 — 이미 가입한 이메일
      res.status(409).json({ message: '이미 등록된 데이터', code: err.code });
      return;
    }
    if (err.code === 'P2003') {   // 외래키 제약 위반 — 주문 이력이 있는 메뉴 삭제
      res.status(409).json({ message: '다른 데이터가 참조하고 있어 처리할 수 없음', code: err.code });
      return;
    }
    res.status(500).json({ message: '데이터베이스 요청 오류', code: err.code });
    return;
  }

  const message = err instanceof Error ? err.message : '알 수 없는 오류';
  res.status(500).json({ message });
};
```

**Q39. [9강] Store가 상태 코드를 정하지 않는 이유는?**
A. Store는 HTTP를 모르고 데이터 · `null` · `boolean`만 반환합니다. 상태 코드는 Controller가 결과를 보고 정합니다(예: `null`이면 404). 이렇게 나누면 같은 Store 함수를 여러 요청에서 재사용할 수 있고, DB 접근 방식이 바뀌어도 Controller는 그대로 둘 수 있습니다.
`src/stores/orderStore.ts:66`
```ts
export async function updateStatus(id: number, status: OrderStatus) {
  try {
    return await prisma.order.update({ where: { id }, data: { status }, include: orderInclude });
  } catch (err) {
    if (isPrismaError(err, 'P2025')) return null;
    throw err;
  }
}
```
`src/controllers/orderController.ts:252`
```ts
  const updated = await orderStore.updateStatus(id, next);
  if (!updated) { res.status(404).json({ message: '주문 없음' }); return; }
```

**Q40. [10강] 로그인한 뒤 다음 요청에서 `req.user`는 어떻게 다시 채워지나요?**
A. 로그인에 성공하면 `serializeUser`가 세션에 사용자 id만 저장합니다. 이후 요청마다 `passport.session()`이 세션의 id를 읽고, `deserializeUser`가 DB에서 사용자를 조회해 `req.user`에 넣습니다. id만 저장하므로 세션이 가볍고, 매 요청 최신 이름 · 역할을 씁니다. 세션은 메모리에 있어서 서버가 다시 시작되면(`tsx watch` 포함) 다시 로그인해야 합니다.
`src/passport.ts:24`
```ts
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// 요청마다 세션의 id로 사용자를 조회하여 req.user에 저장
passport.deserializeUser(async (id: number, done) => {
  try {
    const user = await userStore.findById(id);
    done(null, user ?? false);   // 없으면 로그아웃 상태
  } catch (err) {
    done(err);
  }
});
```

**Q41. [11강] 수정할 대상이 없을 때(P2025)는 어떻게 404가 되나요? `return await`는 왜 썼나요?**
A. Store가 P2025를 잡아 `null`을 반환하고, Controller가 404로 응답합니다. `return await`로 써야 오류가 try 블록 안에서 발생해 catch가 잡을 수 있습니다. `await` 없이 Promise를 바로 반환하면 오류가 함수 밖에서 나서 catch를 거치지 않습니다.
`src/stores/orderStore.ts:51`
```ts
export async function update(id: number, changes: OrderChanges) {
  const data: Prisma.OrderUpdateInput = {};
  if (changes.pickupAt !== undefined) data.pickupAt = changes.pickupAt;
  if (changes.request !== undefined) data.request = changes.request;
  if (changes.totalPrice !== undefined) data.totalPrice = changes.totalPrice;
  if (changes.items !== undefined) data.items = { deleteMany: {}, create: changes.items };
  try {
    return await prisma.order.update({ where: { id }, data, include: orderInclude });
  } catch (err) {
    if (isPrismaError(err, 'P2025')) return null;
    throw err;
  }
}
```

**Q42. [12강] 주문 이력이 있는 메뉴를 삭제하면 어떻게 되나요? `onDelete`는 어떻게 설정했나요?**
A. OrderItem → Order에만 `onDelete: Cascade`를 둬서 주문이 지워지면 항목도 지워집니다. Menu 쪽은 기본값(Restrict)이라, 주문 항목이 참조하는 메뉴를 지우면 외래키 오류(P2003)가 나고 에러 핸들러가 409로 응답합니다(requests.http 38). 그래서 판매를 멈출 때는 삭제 대신 `isAvailable: false`로 바꿉니다.
`prisma/schema.prisma:63`
```prisma
  order     Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  menu      Menu  @relation(fields: [menuId], references: [id])
```

**Q43. [13강] 작성자 본인 확인은 어디서 어떤 순서로 하나요?**
A. Controller에서 대상을 먼저 조회합니다. 없으면 404, 있으면 작성자 id와 로그인 사용자 id를 비교해 다르면 403입니다. 대상이 있어야 작성자를 비교할 수 있으므로 404가 403보다 먼저입니다(requests.http 11: 손님B가 손님A의 주문 수정 → 403).
`src/controllers/orderController.ts:192`
```ts
  // 작성자 확인: 대상이 없으면 404 → 본인 주문이 아니면 403
  const order = await orderStore.findById(id);
  if (!order) { res.status(404).json({ message: '주문 없음' }); return; }
  if (order.customerId !== req.user!.id) { res.status(403).json({ message: '본인 주문만 수정할 수 있습니다' }); return; }
```

**Q44. [14강] 로그인 실패 응답이 JSON이 아닌데 화면이 오류 없이 처리하는 이유는?**
A. Passport의 로그인 실패 응답 본문은 JSON이 아니라 `Unauthorized`라는 문자열입니다. `api()`는 응답을 문자열로 먼저 읽고 `JSON.parse`가 실패하면 `{ message: text }`로 바꿔, 화면이 상태 코드(401)로 안내 문구를 고를 수 있게 합니다. 화면에 넣는 값은 `textContent`로 넣어 사용자 입력의 HTML이 실행되지 않게 합니다(XSS 방지).
`public/js/api.js:14`
```js
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };   // JSON이 아닌 응답(예: Passport 로그인 실패의 'Unauthorized')
  }
```

**Q45. [고유 기능] U-1 시간대 한도는 어떻게 판단하고, 동시에 주문이 몰리면 어떻게 되나요?**
A. `checkPickupAt`이 현재 시각 이후인지(아니면 400), 한국 시각 기준 영업시간 09:00~22:00 안인지(아니면 400), 같은 시간대의 취소되지 않은 주문이 5건 이상인지(그러면 409) 순서로 검사합니다. 개수 확인과 등록이 하나의 트랜잭션이 아니어서, 그 사이에 다른 요청이 끼면 6건이 될 수 있습니다. 강의 범위에 맞춰 "개수 확인 → 등록"으로 구현했고, 트랜잭션으로 묶으면 줄일 수 있습니다(설명 문서 1.4).
`src/controllers/orderController.ts:35`
```ts
async function checkPickupAt(pickupAt: Date, excludeId?: number): Promise<Rejection | null> {
  if (pickupAt.getTime() <= Date.now()) {
    return { status: 400, message: '픽업 시각은 현재 시각 이후여야 합니다' };
  }
  // 서버의 시간대와 상관없이 한국 시각(UTC+9)으로 바꿔 영업시간과 비교
  const local = new Date(pickupAt.getTime() + config.UTC_OFFSET_HOURS * HOUR_MS);
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  if (minutes < toMinutes(config.OPEN_TIME) || minutes >= toMinutes(config.CLOSE_TIME)) {
    return { status: 400, message: `영업시간(${config.OPEN_TIME}~${config.CLOSE_TIME}) 안의 시각만 가능합니다` };
  }
  // 취소되지 않은 주문만 센다. 개수 확인과 등록 사이에 다른 요청이 들어오면 한도를 넘을 수 있음(설명 문서의 한계)
  const count = await orderStore.countActiveInSlot(pickupAt, excludeId);
  if (count >= config.MAX_ORDERS_PER_SLOT) {
    return { status: 409, message: `이 시간대는 주문이 가득 찼습니다(최대 ${config.MAX_ORDERS_PER_SLOT}건)` };
  }
  return null;
}
```

