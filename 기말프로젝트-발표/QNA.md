# 기말 프로젝트 질의응답(Q&A) — 강의별 정리

> 캠퍼스 카페 픽업 주문 서비스 · 김세창 60221303 · 발표 12/8(화) 질의응답 1분 대비
> 답변 요령(최종 안내 12쪽): **파일과 함수 이름 → 판단 조건 → 응답 상태 코드** 순서로 말하고, 코드 화면을 열어 보여 준다.

**자료 출처**
- 강의 원본(1~14강)은 이 문서를 만든 세션에 없었습니다. 강의 주제는 아래 두 자료에서 가져왔습니다.
  - 과제 3 브랜치의 강의 목록 `.claude/lectures.json`: 1~12강 제목과 주제
  - 이전 세션이 강의 원본을 보고 작성한 `기말프로젝트-발표준비.md`: 13 · 14강 주제 포함
- 질문 범위와 답변 요령은 사용자가 올린 「기말 프로젝트 최종 안내」 8 · 12쪽을 따랐습니다.
- 코드는 모두 제출 zip의 실제 파일에서 그대로 가져왔고, `파일:줄번호`를 붙였습니다.
- 강의 원본과 대조하려면 원본 PDF를 올려 주세요.

---

## 1강 — 노드 입문 및 프로젝트 시작 (ESM · .js 확장자 · npm/package.json)

**Q1. Node.js는 이 프로젝트에서 무슨 역할을 하나요?**
A. 브라우저 밖에서 JavaScript(TypeScript)를 실행하는 환경입니다. Express 서버 `src/app.ts`를 실행하고, 같은 서버가 API와 화면 파일을 함께 제공합니다.
`src/app.ts:34`
```ts
app.listen(config.PORT, () => {
  console.log(`http://localhost:${config.PORT}에서 대기 중`);
});
```

**Q2. `"type": "module"`과 import 경로 끝의 `.js`는 왜 필요한가요?**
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

**Q3. dependencies와 devDependencies는 어떻게 나눴나요?**
A. 서버 실행에 필요한 패키지(express · Prisma Client · bcrypt · passport · express-session)는 dependencies에 넣었습니다. 개발할 때만 쓰는 도구(typescript · tsx · prisma CLI · @types/*)는 devDependencies에 넣었습니다.
`package.json:14`
```json
  "dependencies": {
    "@prisma/adapter-pg": "^7.10.1",
    "@prisma/client": "^7.10.1",
    "bcrypt": "^6.0.0",
    "express": "^5.3.0",
    "express-session": "^1.19.0",
    "morgan": "^1.12.1",
    "passport": "^0.7.0",
    "passport-local": "^1.0.0",
    "pg": "^8.23.1"
  },
```

**Q4. `package-lock.json`은 왜 제출하나요?**
A. 설치된 패키지의 정확한 버전을 기록하는 파일입니다. 평가자가 `npm install`을 해도 개발할 때와 같은 버전이 설치되어, 버전 차이로 생기는 실행 오류를 막습니다. 최종 안내 3쪽의 필수 파일이기도 합니다.

---

## 2강 — TypeScript 기초 I (strict · any 금지 · 매개변수/반환 타입 · ?. ??)

**Q5. `npm run check`는 무엇을 하나요? 개발 서버(tsx)와 무엇이 다른가요?**
A. `tsc --noEmit`으로 JS 파일은 만들지 않고 타입 검사만 합니다. `tsx`는 타입 검사 없이 바로 실행하기 때문에, 타입 오류는 `check`로 따로 확인합니다.
`package.json:8`
```json
    "dev": "tsx watch --env-file=.env src/app.ts",
    "check": "tsc --noEmit",
```

**Q6. `any`를 쓰지 않은 이유와 대신 쓴 것은?**
A. `any`를 쓰면 그 값의 타입 검사가 꺼집니다. 형태를 알 수 없는 요청 본문은 `unknown`으로 받고, Controller에서 `typeof`로 확인한 뒤 사용합니다. 코드 전체에 `any`는 0회입니다.
`src/types.ts:43`
```ts
export interface MenuBody {
  name?: unknown; category?: unknown; price?: unknown; description?: unknown; isAvailable?: unknown;
}
```

**Q7. `?.`와 `??`는 어디에 썼나요?**
A. `??`는 값이 `undefined` · `null`일 때 기본값을 줍니다. 환경 변수가 없으면 기본값을 쓰는 데 사용했습니다. `?.`는 앞의 값이 없을 수 있을 때 안전하게 속성에 접근합니다. 본문이 없는 요청에서 `req.body?.status`처럼 썼습니다.
`src/config.ts:11`
```ts
const MAX_ORDERS_PER_SLOT = Number(process.env.MAX_ORDERS_PER_SLOT ?? 5);
const SLOT_MINUTES = Number(process.env.SLOT_MINUTES ?? 10);
```
`src/controllers/orderController.ts:236`
```ts
  const next = req.body?.status;
```

**Q8. 함수의 매개변수와 반환 타입은 어떻게 적었나요?**
A. 검사 함수는 매개변수와 반환 타입을 명시했습니다. 예를 들어 `parsePickupAt`은 `unknown`을 받아 `Date | null`을 반환합니다. 형식이 틀리면 `null`을 돌려주고, 호출한 쪽이 400으로 응답합니다.
`src/controllers/orderController.ts:20`
```ts
function parsePickupAt(value: unknown): Date | null {
  if (typeof value !== 'string') return null;
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return null;
  const slotMs = config.SLOT_MINUTES * 60 * 1000;
  return new Date(Math.floor(time / slotMs) * slotMs);
}
```

---

## 3강 — 비동기 JavaScript와 TypeScript (Promise<T> · async/await · catch(error: unknown))

**Q9. 왜 async/await를 썼나요?**
A. DB 요청(Prisma)이 Promise를 반환하기 때문입니다. 결과를 기다린 뒤 다음 검사나 응답을 해야 하므로 Controller를 `async`로 만들고 `await`로 기다립니다.
`src/controllers/orderController.ts:130`
```ts
  const order = await orderStore.findById(Number(req.params.id));
  if (!order) {
    res.status(404).json({ message: '주문 없음' });
    return;
  }
```

**Q10. `Promise<number>`처럼 반환 타입에 Promise를 적은 곳은?**
A. Store 함수입니다. `countActiveInSlot`은 Prisma `count`가 돌려주는 Promise를 그대로 반환하므로 `Promise<number>`로 적었습니다. 그대로 반환할 때는 `async`를 붙이지 않았습니다.
`src/stores/orderStore.ts:29`
```ts
export function countActiveInSlot(pickupAt: Date, excludeId?: number): Promise<number> {
  const where: Prisma.OrderWhereInput = { pickupAt, status: { not: 'CANCELED' } };
  if (excludeId !== undefined) where.id = { not: excludeId };
  return prisma.order.count({ where });
}
```

**Q11. 오류를 잡을 때 `err`의 타입은?**
A. `catch`의 오류는 무엇이든 될 수 있으므로 `unknown`으로 다룹니다. `isPrismaError`는 `unknown`을 받아 `instanceof`로 Prisma 오류인지 확인한 뒤 코드를 비교합니다.
`src/stores/prismaError.ts:5`
```ts
export function isPrismaError(err: unknown, code: string): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}
```

**Q12. `Promise.all`은 어디에 썼나요?**
A. 메뉴 상세 화면에서 로그인 정보(`/auth/me`)와 메뉴 정보(`/menus/:id`)를 동시에 요청합니다. 두 요청이 서로 기다릴 필요가 없어서 함께 보냅니다.
`public/js/menu.js:10`
```js
const [user, result] = await Promise.all([renderNav(), api('GET', `/menus/${id}`)]);   // 두 요청을 함께
```

---

## 4강 — TypeScript 기초 II (interface/type · 리터럴 유니언 · typeof 좁히기 · unknown)

**Q13. 역할 · 메뉴 분류 · 주문 상태는 어떻게 정의했나요?**
A. 리터럴 유니언 타입으로 `src/types.ts` 한 곳에만 정의했습니다. 허용 값을 한 곳에서 관리하므로 오타가 있으면 타입 검사에서 걸립니다.
`src/types.ts:3`
```ts
export type Role = 'CUSTOMER' | 'OWNER';
export type MenuCategory = 'COFFEE' | 'TEA' | 'BEVERAGE' | 'DESSERT';
export type OrderStatus = 'RECEIVED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELED';
```

**Q14. DB에는 String으로 저장하는데 허용 값은 어떻게 검사하나요?**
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

**Q15. `interface`와 `type`은 어떻게 나눠 썼나요?**
A. 객체의 형태는 `interface`(예: `NewOrder`, `MenuInput`)로, 허용 값 목록은 리터럴 유니언 `type`(예: `OrderStatus`)으로 정의했습니다.
`src/types.ts:62`
```ts
export interface NewOrder {
  pickupAt: Date; request: string; customerId: number; totalPrice: number; items: ItemInput[];
}
```

**Q16. `typeof`로 좁히기는 어디서 쓰나요?**
A. 입력 검증에서 씁니다. 가격은 `typeof === 'number'`이고 정수이며 0 이상인지 확인합니다. 통과하면 `value is number`로 타입이 좁혀집니다.
`src/controllers/menuController.ts:16`
```ts
function isPrice(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}
```

---

## 5강 — Node.js 프로젝트 관리와 내장 기능 (npm scripts · process.env · path)

**Q17. npm scripts는 각각 무엇을 하나요?**
A. `dev`는 `.env`를 읽어 변경 감시 모드로 실행하고, `check`는 타입 검사, `reset`은 DB 초기화 후 시드 입력, `postinstall`은 `npm install` 뒤에 Prisma Client를 생성합니다.
`package.json:6`
```json
  "scripts": {
    "postinstall": "prisma generate",
    "dev": "tsx watch --env-file=.env src/app.ts",
    "check": "tsc --noEmit",
    "build": "tsc",
    "start": "node --env-file=.env dist/app.js",
    "reset": "prisma migrate reset --force && prisma db seed"
  },
```

**Q18. 환경 변수는 어떻게 읽고 검증하나요?**
A. `src/config.ts`에서 `process.env`로 읽습니다. `SESSION_SECRET`이나 `DATABASE_URL`이 없으면 서버를 시작하지 않고 오류를 냅니다. 포트 · 비밀값 · 시간대 한도 · 영업시간을 코드에 직접 적지 않고 모두 `.env`에서 가져옵니다.
`src/config.ts:3`
```ts
const SESSION_SECRET = process.env.SESSION_SECRET;
const DATABASE_URL = process.env.DATABASE_URL;

if (!SESSION_SECRET || !DATABASE_URL) {
  throw new Error('.env에 SESSION_SECRET · DATABASE_URL 필요');
}
```

**Q19. `.env`와 `.env.example`의 차이는? 왜 `.env`는 제출하지 않나요?**
A. `.env`에는 DB 비밀번호와 세션 비밀값이 들어 있어 Git과 제출물에서 뺍니다. `.env.example`에는 변수 이름만 두고 함께 제출합니다. 평가자는 이 이름대로 자기 `.env`를 만듭니다(최종 안내 3쪽).

**Q20. `path`와 `fileURLToPath`는 왜 썼나요?**
A. ESM에는 `__dirname`이 없습니다. 그래서 `import.meta.url`로 현재 파일 위치를 구하고, `path.join`으로 `public` 폴더 경로를 운영체제에 맞게 만듭니다.
`src/app.ts:15`
```ts
const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
```

---

## 6강 — 기본 HTTP 서버 (요청/응답 · 상태 코드 · REST)

**Q21. 상태 코드는 어디에 무엇을 썼나요?**
A. 조회 200, 등록 201, 취소 · 로그아웃 204, 입력 오류 400, 로그인 필요 401, 권한 없음 403, 대상 없음 404, 규칙 위반 409(시간대 가득 · 판매 중지 · 상태), 서버 오류 500입니다.
`src/controllers/orderController.ts:165`
```ts
  res.status(201).json(order);
```
`src/controllers/orderController.ts:229`
```ts
  res.sendStatus(204);
```

**Q22. REST 방식으로 URL과 메서드를 어떻게 정했나요?**
A. 자원은 명사(`/orders`, `/menus`), 행위는 메서드(GET 조회 · POST 등록 · PATCH 수정 · DELETE 삭제)로 표현했습니다. 주문 상태 변경은 하위 자원 `/orders/:id/status`로 분리했습니다.
`src/routes/orderRouter.ts:11`
```ts
router.get('/', order.list);                    // 손님: 내 주문 / 점주: 전체 주문
router.get('/:id', validateId, order.getById);
router.post('/', requireRole('CUSTOMER'), order.create);
router.patch('/:id', requireRole('CUSTOMER'), validateId, order.update);
router.delete('/:id', requireRole('CUSTOMER'), validateId, order.cancel);
router.patch('/:id/status', requireRole('OWNER'), validateId, order.changeStatus);
```

**Q23. 409는 언제 쓰나요? 400과 무엇이 다른가요?**
A. 400은 요청 형식이 잘못된 경우(수량 0, 날짜 형식 오류)입니다. 409는 형식은 맞지만 현재 데이터 상태와 충돌하는 경우입니다. 시간대 가득, 판매 중지 메뉴, 제조 중 주문 수정, 이메일 중복이 409입니다.

---

## 7강 — Express 시작 (라우팅 · req/res · Request 제네릭 · 선언 순서 · JSON body)

**Q24. `RequestHandler<IdParams, unknown, OrderBody | undefined>`의 제네릭은 각각 무엇인가요?**
A. 순서대로 경로 매개변수(Params), 응답 본문(ResBody), 요청 본문(ReqBody), 쿼리(ReqQuery)의 타입입니다. 본문이 없는 요청도 있으므로 `| undefined`를 붙였습니다.
`src/controllers/orderController.ts:169`
```ts
export const update: RequestHandler<IdParams, unknown, OrderBody | undefined> = async (req, res) => {
  const id = Number(req.params.id);
  const body: OrderBody = req.body ?? {};
```

**Q25. 응답한 뒤 `return`을 쓰는 이유는?**
A. 한 요청에는 응답을 한 번만 보낼 수 있습니다. 검사에 걸려 응답했으면 `return`으로 함수를 끝내야 아래 코드가 두 번째 응답을 보내지 않습니다.
`src/controllers/orderController.ts:148`
```ts
  if (pickupAt === null || items === null || typeof request !== 'string') {
    res.status(400).json({ message: 'pickupAt(ISO 시각) · items(메뉴 id와 1 이상 정수 수량) · request(문자열)를 확인하세요' });
    return;
  }
```

**Q26. 경로 선언 순서에서 주의한 점은?**
A. `/:id/status`처럼 더 구체적인 경로와 `/:id`가 함께 있어도 메서드와 경로 모양이 달라 충돌하지 않게 했습니다. 고정 경로는 `/:id`보다 먼저 선언하는 것이 원칙입니다.

**Q27. JSON 본문은 어떻게 읽나요?**
A. `app.use(express.json())`이 JSON 본문을 해석해 `req.body`에 넣습니다. 이것이 없으면 `req.body`가 undefined가 되어 모든 등록 요청이 400이 됩니다.
`src/app.ts:19`
```ts
app.use(express.json());                         // JSON 본문
```

---

## 8강 — 미들웨어와 에러 처리 (순서 · morgan/static/json · 404 · 에러 핸들러)

**Q28. 미들웨어 등록 순서와 그 이유는?**
A. 등록 순서가 실행 순서입니다. 요청 로그 → 화면 파일 → JSON 해석 → 세션 → Passport 순서이고, 그다음 Router → 404 → 에러 처리 순입니다. Passport는 세션이 있어야 `req.user`를 복원하므로 session 뒤에 둡니다.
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

**Q29. 에러 처리 미들웨어는 일반 미들웨어와 어떻게 구분되나요?**
A. 매개변수가 4개(`err, req, res, next`)입니다. 맨 마지막에 장착합니다. 이미 응답을 보내기 시작했으면 Express 기본 처리기에 넘깁니다.
`src/middlewares/errorHandlers.ts:20`
```ts
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // 응답을 이미 보내기 시작했으면 Express 기본 처리기에 넘김
  if (res.headersSent) {
    next(err);
    return;
  }
```

**Q30. Controller에 try/catch가 없는데 DB 오류는 어떻게 처리되나요?**
A. Express 5는 async 핸들러가 던진 오류(거부된 Promise)를 자동으로 에러 핸들러에 넘깁니다. 에러 핸들러가 Prisma 오류 코드에 따라 409나 500으로 응답합니다.

**Q31. 잘못된 JSON 본문과 없는 경로는 어떻게 처리하나요?**
A. `express.json()`이 해석에 실패하면 `SyntaxError`가 에러 핸들러로 와서 400이 됩니다. 어떤 Router도 응답하지 않은 요청은 `notFound`가 404로 응답합니다(requests.http 40).
`src/middlewares/errorHandlers.ts:29`
```ts
  if (err instanceof SyntaxError) {
    res.status(400).json({ message: '잘못된 JSON 본문' });
    return;
  }
```
`src/middlewares/errorHandlers.ts:16`
```ts
export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: `Cannot ${req.method} ${req.path}` });
};
```

---

## 9강 — 서버 구조화 (Router · Controller · Store 분리)

**Q32. Router · Controller · Store를 나눈 이유는?**
A. Router는 경로와 미들웨어 연결, Controller는 입력 검증 · 규칙 확인 · 상태 코드 결정, Store는 DB 접근만 맡습니다. Store는 HTTP를 몰라서 데이터 · null · boolean만 반환하고, 상태 코드는 Controller가 정합니다.
`src/app.ts:28`
```ts
app.use('/auth', authRouter);
app.use('/menus', menuRouter);
app.use('/orders', orderRouter);
```
`src/stores/orderStore.ts:24`
```ts
export function findById(id: number) {
  return prisma.order.findUnique({ where: { id }, include: orderInclude });
}
```

**Q33. Router 단위로 미들웨어를 장착한 예는?**
A. 주문 Router는 `router.use(requireLogin)`으로 모든 주문 요청에 로그인을 요구합니다. 메뉴 Router는 등록 · 수정 · 삭제에만 `ownerOnly`(로그인 → 점주 확인)를 붙였습니다.
`src/routes/orderRouter.ts:9`
```ts
router.use(requireLogin);                       // 이 Router의 모든 요청 — 로그인하지 않았으면 401
```
`src/routes/menuRouter.ts:8`
```ts
const ownerOnly = [requireLogin, requireRole('OWNER')];   // 401 → 403 순서
```

**Q34. `validateId`는 무엇을 하나요?**
A. 경로의 `:id`가 1 이상의 정수인지 검사하는 미들웨어입니다. 아니면 400으로 응답하고 Controller까지 가지 않습니다.
`src/middlewares/errorHandlers.ts:6`
```ts
export const validateId: RequestHandler<{ id: string }> = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ message: '잘못된 id' });
    return;
  }
  next();
};
```

---

## 10강 — 쿠키와 세션

**Q35. 세션과 쿠키는 어떻게 함께 동작하나요?**
A. 서버는 로그인 정보를 세션 저장소에 두고, 브라우저에는 세션 ID만 쿠키(`connect.sid`)로 줍니다. 이후 요청마다 브라우저가 쿠키를 보내면 서버가 해당 세션을 찾습니다.
`src/app.ts:20`
```ts
app.use(session({                                // 세션 — 로그인 상태 유지
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));
```

**Q36. `resave: false`, `saveUninitialized: false`의 의미는?**
A. 바뀐 내용이 없으면 세션을 다시 저장하지 않고, 로그인하지 않은 빈 세션은 만들지 않습니다. 불필요한 세션과 쿠키를 줄입니다.

**Q37. 세션 저장소가 메모리라서 생기는 문제는?**
A. 서버가 다시 시작되면 세션이 모두 지워져 다시 로그인해야 합니다. `tsx watch`는 파일을 저장할 때마다 서버를 다시 띄우므로, 시연 중에는 파일을 저장하지 않습니다.

**Q38. 세션 비밀값은 어디서 오나요?**
A. 세션 쿠키 서명에 쓰는 `SESSION_SECRET`은 `.env` → `config.ts`에서 읽습니다. 값이 없으면 서버가 시작되지 않습니다.

---

## 11강 — Prisma와 Supabase(PostgreSQL) 연동 (schema · @map · migrate · findMany · contains/mode · P2025)

**Q39. PostgreSQL · Supabase · Prisma의 역할은?**
A. PostgreSQL은 데이터베이스, Supabase는 그 DB를 제공하는 서비스, Prisma는 TypeScript 코드로 DB에 질의하는 ORM입니다. 연결은 IPv4를 지원하는 Session pooler 연결 문자열을 씁니다.
`src/db.ts:7`
```ts
const adapter = new PrismaPg({ connectionString: config.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
```

**Q40. `@map` · `@@map`은 왜 썼나요?**
A. 코드에서는 camelCase(`passwordHash`), DB 테이블과 열은 snake_case(`password_hash`, `users`)로 쓰기 위해서입니다.
`prisma/schema.prisma:18`
```prisma
  passwordHash String   @map("password_hash")   // bcrypt 해시 (평문 저장 금지)
```
`prisma/schema.prisma:25`
```prisma
  @@map("users")
```

**Q41. migrate dev · generate · reset은 각각 무엇을 하나요?**
A. `migrate dev`는 스키마 변경을 SQL로 만들어 `migrations/`에 기록하고 적용합니다. `generate`는 모델에 맞는 Prisma Client 코드를 만듭니다(Prisma 7은 자동 생성하지 않아 `postinstall`에 넣음). `reset`은 DB를 비우고 migrations를 다시 적용한 뒤 시드를 실행합니다.

**Q42. 메뉴 이름 검색은 어떻게 대소문자를 무시하나요?**
A. `contains`에 `mode: 'insensitive'`를 붙였습니다. where는 빈 객체로 시작해 전달된 조건만 추가합니다.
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

**Q43. 수정 대상이 없을 때(P2025)는 어떻게 처리하나요?**
A. Store가 P2025를 잡아 `null`을 반환하고, Controller가 404로 응답합니다. `return await`를 써야 오류가 try 안에서 잡힙니다.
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

---

## 12강 — Prisma CRUD와 관계 (@unique/P2002 · 외래키 · @relation/onDelete · include · P2003)

**Q44. 데이터 모델 4개의 관계는?**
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

**Q45. N:M을 OrderItem 모델로 직접 만든 이유는?**
A. 수량과 **주문 당시 단가(unitPrice)**를 함께 저장해야 하기 때문입니다. 메뉴 가격이 나중에 바뀌어도 기존 주문 금액이 유지됩니다(U-3). `@@unique([orderId, menuId])`로 한 주문에 같은 메뉴는 한 줄만 허용합니다.

**Q46. `onDelete: Cascade`는 어디에 썼고, 메뉴 쪽은 왜 안 썼나요?**
A. OrderItem → Order에만 썼습니다. 주문이 지워지면 항목도 지워집니다. Menu 쪽은 기본값(Restrict)이라 주문 이력이 있는 메뉴를 지우면 외래키 오류(P2003)가 나고, 에러 핸들러가 409로 응답합니다.
`src/middlewares/errorHandlers.ts:36`
```ts
    if (err.code === 'P2002') {   // 고유 제약 위반 — 이미 가입한 이메일
      res.status(409).json({ message: '이미 등록된 데이터', code: err.code });
      return;
    }
    if (err.code === 'P2003') {   // 외래키 제약 위반 — 주문 이력이 있는 메뉴 삭제
      res.status(409).json({ message: '다른 데이터가 참조하고 있어 처리할 수 없음', code: err.code });
      return;
    }
```

**Q47. `include`와 `select`는 어떻게 나눠 썼나요?**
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

**Q48. 주문 등록과 수정에서 항목은 어떻게 저장하나요?**
A. 등록은 중첩 생성(`items: { create: [...] }`)으로 주문과 항목을 한 번에 저장합니다. 수정은 `deleteMany: {}`로 기존 항목을 지우고 새 항목으로 교체합니다.
`src/stores/orderStore.ts:44`
```ts
      items: { create: input.items },
```
`src/stores/orderStore.ts:56`
```ts
  if (changes.items !== undefined) data.items = { deleteMany: {}, create: changes.items };
```

**Q49. seed.ts는 왜 필요하고, id가 항상 같은 이유는?**
A. 평가자는 `npm run reset` 직후 requests.http를 순서대로 실행하므로, id가 고정된 초기 데이터가 필요합니다. 한 건씩 순서대로 등록하므로 사용자 1~4 · 메뉴 1~8 · 주문 1~6이 항상 같습니다. 비밀번호는 bcrypt 해시로 저장합니다.
`prisma/seed.ts:51`
```ts
  const passwordHash = await bcrypt.hash(PASSWORD, SALT_ROUNDS);
  for (const u of users) {
    await prisma.user.create({ data: { ...u, passwordHash } });
  }
```

---

## 13강 — 인증과 인가 (bcrypt · Passport · 401/403 · 작성자 확인)

**Q50. 비밀번호는 어떻게 저장하고 비교하나요?**
A. 회원가입 때 `bcrypt.hash`(비용 인자 10)로 해시만 저장합니다. 로그인 때는 `bcrypt.compare`가 입력값을 같은 솔트로 해시해 저장된 해시와 비교합니다. 해시는 되돌릴 수 없어 DB가 유출돼도 원래 비밀번호를 알 수 없습니다.
`src/controllers/authController.ts:39`
```ts
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userStore.create({ email, passwordHash, name, role: 'CUSTOMER' });
```
`src/passport.ts:13`
```ts
      const ok = await bcrypt.compare(password, user.passwordHash); // 해시와 비교
      if (!ok) return done(null, false);                            // 비밀번호 불일치 → 401
```

**Q51. Passport의 LocalStrategy · serializeUser · deserializeUser는 각각 언제 실행되나요?**
A. 로그인 요청 때 LocalStrategy가 이메일 · 비밀번호를 확인합니다. 성공하면 serializeUser가 세션에 사용자 id만 저장합니다. 이후 요청마다 deserializeUser가 id로 사용자를 조회해 `req.user`에 넣습니다.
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

**Q52. 401과 403의 차이와 이 프로젝트의 예는?**
A. 401은 누구인지 모르는 경우(로그인 안 함)로 `requireLogin`이 판단합니다. 403은 누구인지 알지만 권한이 없는 경우입니다. 손님이 메뉴를 등록하거나(`requireRole`), 손님B가 손님A의 주문을 수정하는 경우입니다.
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

**Q53. 작성자 본인 확인은 어떤 순서로 하나요?**
A. Controller에서 대상을 먼저 조회합니다. 없으면 404, 있으면 작성자 id와 로그인 사용자 id를 비교해 다르면 403입니다. 대상이 있어야 작성자를 비교할 수 있으므로 404가 403보다 먼저입니다.
`src/controllers/orderController.ts:192`
```ts
  // 작성자 확인: 대상이 없으면 404 → 본인 주문이 아니면 403
  const order = await orderStore.findById(id);
  if (!order) { res.status(404).json({ message: '주문 없음' }); return; }
  if (order.customerId !== req.user!.id) { res.status(403).json({ message: '본인 주문만 수정할 수 있습니다' }); return; }
```

**Q54. `req.user`의 타입은 어떻게 정했나요?**
A. `declare global`로 `Express.User` 인터페이스에 id · email · name · role을 선언했습니다. 이 선언이 없으면 `req.user.id`에서 타입 오류가 납니다.
`src/types.ts:27`
```ts
declare global {
  namespace Express {
    interface User {
      id: number;
      email: string;
      name: string;
      role: string;
    }
  }
}
```

---

## 14강 — 프론트엔드 연동 (static · fetch · 세션 쿠키 · XSS)

**Q55. 화면은 어떻게 제공하고, CORS 설정이 필요 없는 이유는?**
A. `express.static`으로 `public/`의 HTML · CSS · JS를 같은 서버가 제공합니다. 화면과 API가 같은 출처라 CORS가 필요 없고, 세션 쿠키도 자동으로 전송됩니다.
`src/app.ts:18`
```ts
app.use(express.static(publicDir));              // 화면(HTML · CSS · JS)
```

**Q56. 모든 화면은 어떻게 서버에 요청하나요?**
A. `public/js/api.js`의 `api()` 함수가 `fetch`로 JSON을 주고받습니다. 상태 코드와 데이터를 함께 돌려주고, JSON이 아닌 응답(Passport 로그인 실패의 `Unauthorized` 문자열)도 메시지로 바꿔 처리합니다.
`public/js/api.js:2`
```js
export async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(url, options);            // 같은 출처라 세션 쿠키가 자동 전송됨
  } catch {
    return { ok: false, status: 0, data: { message: '서버에 연결할 수 없습니다' } };   // 네트워크 오류
  }
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };   // JSON이 아닌 응답(예: Passport 로그인 실패의 'Unauthorized')
  }
  return { ok: res.ok, status: res.status, data };
}
```

**Q57. 응답 상태 코드에 따라 화면은 어떻게 달라지나요?**
A. 성공하면 결과를 표시하거나 이동합니다. 401이면 `redirectIf401`이 로그인 화면으로 보내고, 400 · 403 · 409는 서버의 메시지를 화면에 표시합니다.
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

**Q58. `textContent`를 쓰고 `innerHTML`을 쓰지 않은 이유는?**
A. 사용자 입력(요청 사항, 이름)에 HTML 태그가 들어 있어도 실행되지 않게 하기 위해서입니다(XSS 방지).
`public/js/api.js:45`
```js
export function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
```

**Q59. 폼 제출에서 `event.preventDefault()`는 왜 필요한가요?**
A. 기본 폼 제출은 웹페이지를 새로 불러옵니다. 이를 막고 fetch로 JSON을 보내기 위해서입니다.
`public/js/login.js:9`
```js
  event.preventDefault();                               // 웹페이지 이동 대신 fetch로 요청
  const form = new FormData(event.target);
  const result = await api('POST', '/auth/login', { email: form.get('email'), password: form.get('password') });
```

**Q60. 로그인 상태에 따라 상단 메뉴를 어떻게 바꾸나요?**
A. `nav.js`가 `GET /auth/me`로 로그인 여부와 역할을 확인합니다. 손님에게는 "내 주문", 점주에게는 "주문 관리 · 메뉴 등록", 비로그인 사용자에게는 "로그인"을 보여 줍니다.
`public/js/nav.js:6`
```js
  const me = await api('GET', '/auth/me');
  const user = me.ok ? me.data : null;           // 401이면 로그아웃 상태
  const link = (href, text, className) => { const a = el('a', text, className); a.href = href; return a; };
  header.replaceChildren(link('/', '캠퍼스 카페 픽업', 'title'), link('/', '메뉴'));
  if (user) header.append(link('/orders.html', user.role === 'OWNER' ? '주문 관리' : '내 주문'));
  if (user?.role === 'OWNER') header.append(link('/menu-edit.html', '메뉴 등록'));
```

---

## 고유 기능 (U-1 ~ U-3) — 판단 조건 질문 대비

**Q61. U-1: 시간대 한도는 어디서 어떻게 판단하나요?**
A. `orderController.checkPickupAt`이 세 가지를 순서대로 검사합니다. 현재 시각 이후인지(아니면 400), 한국 시각 기준 영업시간 09:00~22:00 안인지(아니면 400), 같은 시간대의 취소되지 않은 주문이 5건 이상인지(그러면 409)입니다.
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

**Q62. U-1: 12:05에 주문하면 어느 시간대로 세나요? 취소된 주문은?**
A. `parsePickupAt`이 10분 단위로 내림해 12:00 시간대로 저장합니다. 취소는 행을 지우지 않고 상태를 CANCELED로 바꾸고, 개수를 셀 때 `status: { not: 'CANCELED' }`로 제외합니다. 주문 수정으로 시각을 바꿀 때는 `excludeId`로 자기 주문을 빼고 셉니다.

**Q63. U-2: 허용되는 상태 변경과 판단 위치는?**
A. `types.ts`의 `NEXT_STATUS` 표가 상태마다 다음 단계 하나를 정합니다. `changeStatus`는 요청한 상태가 그 다음 단계가 아니면 409를 보냅니다. 건너뛰기 · 되돌리기 · 완료/취소된 주문 변경이 모두 409입니다.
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

**Q64. U-2: 손님은 언제까지 수정 · 취소할 수 있나요?**
A. 접수(RECEIVED) 상태일 때만 가능합니다. `update` · `cancel`이 상태를 확인해 409로 막고, 화면도 접수 상태가 아니면 수정 폼을 숨깁니다.
`src/controllers/orderController.ts:196`
```ts
  // U-2 — 접수(RECEIVED) 상태에서만 손님이 수정 가능. 제조가 시작되면 409
  if (order.status !== 'RECEIVED') {
    res.status(409).json({ message: `접수 상태에서만 수정할 수 있습니다(현재 ${order.status})` });
    return;
  }
```

**Q65. U-3: 판매 중지 차단과 금액 계산은 어떻게 하나요?**
A. `priceItems`가 메뉴를 조회해, 없으면 404, `isAvailable`이 false면 409입니다. 통과하면 메뉴의 현재 가격을 `unitPrice`로 복사하고 `가격 × 수량`을 더해 총액을 만듭니다. 클라이언트가 보낸 `totalPrice`는 읽지 않습니다(requests.http 17: 100을 보내도 6000).
`src/controllers/orderController.ts:73`
```ts
async function priceItems(
  items: { menuId: number; quantity: number }[],
): Promise<{ items: ItemInput[]; totalPrice: number } | Rejection> {
  const menus = await menuStore.findManyByIds(items.map((item) => item.menuId));
  const priced: ItemInput[] = [];
  let totalPrice = 0;
  for (const item of items) {
    const menu = menus.find((m) => m.id === item.menuId);
    if (!menu) return { status: 404, message: `메뉴 없음: ${item.menuId}` };
    if (!menu.isAvailable) return { status: 409, message: `판매 중지된 메뉴입니다: ${menu.name}` };
    priced.push({ menuId: menu.id, quantity: item.quantity, unitPrice: menu.price });
    totalPrice += menu.price * item.quantity;
  }
  return { items: priced, totalPrice };
}
```

**Q66. 동시에 두 명이 같은 시간대의 마지막 자리를 주문하면?**
A. 개수 확인과 등록이 하나의 트랜잭션이 아니어서, 그 사이에 다른 요청이 끼면 6건이 될 수 있습니다. 강의 범위에 맞춰 "개수 확인 → 등록"으로 구현했습니다. 트랜잭션으로 묶으면 줄일 수 있습니다(설명 문서 1.4).

