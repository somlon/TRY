// 시드 데이터 — npm run reset(migrate reset → db seed)이 실행
// 순서대로 한 건씩 등록하므로 id가 항상 같다: 사용자 1~4, 메뉴 1~8, 주문 1~6 (requests.http가 이 id를 사용)
// 비밀번호는 bcrypt 해시로 저장해야 로그인할 수 있다. 계정은 테스트용(실제 이메일 · 비밀번호 아님)
import bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

// 시드는 DATABASE_URL만 필요하므로 서버 설정(config.ts) 대신 직접 연결 — prisma.config.ts가 .env를 읽음
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const SALT_ROUNDS = 10;
const PASSWORD = 'pass1234';   // 모든 시드 계정 공통 (테스트용)

const users = [
  { email: 'a@test.com', name: '손님A', role: 'CUSTOMER' },       // 1
  { email: 'b@test.com', name: '손님B', role: 'CUSTOMER' },       // 2
  { email: 'owner@test.com', name: '점주A', role: 'OWNER' },      // 3
  { email: 'owner2@test.com', name: '점주B', role: 'OWNER' },     // 4
];

const menus = [
  { name: '아메리카노', category: 'COFFEE', price: 3000, description: '고소한 원두', isAvailable: true, ownerId: 3 },       // 1
  { name: '카페라떼', category: 'COFFEE', price: 3500, description: '우유가 들어간 커피', isAvailable: true, ownerId: 3 }, // 2
  { name: '바닐라라떼', category: 'COFFEE', price: 4000, description: '바닐라 시럽', isAvailable: true, ownerId: 3 },     // 3
  { name: '얼그레이', category: 'TEA', price: 3000, description: '향긋한 홍차', isAvailable: true, ownerId: 3 },          // 4
  { name: '레몬에이드', category: 'BEVERAGE', price: 3500, description: '상큼한 탄산', isAvailable: true, ownerId: 3 },     // 5
  { name: '딸기스무디', category: 'BEVERAGE', price: 4500, description: '재료 소진', isAvailable: false, ownerId: 3 },      // 6 판매 중지
  { name: '치즈케이크', category: 'DESSERT', price: 4500, description: '꾸덕한 치즈', isAvailable: true, ownerId: 3 },     // 7
  { name: '초코머핀', category: 'DESSERT', price: 3000, description: '점주B의 메뉴', isAvailable: true, ownerId: 4 },      // 8
];

// 픽업 시각은 채점 날짜와 상관없이 미래가 되도록 2030년으로 고정
const orders = [
  // 1~4: 손님B — 2030-01-20 12:00 시간대에 4건(한도 5건 중 4건 → requests.http에서 5번째 201, 6번째 409)
  ...[1, 2, 3, 4].map(() => ({
    customerId: 2, pickupAt: '2030-01-20T12:00:00+09:00', status: 'RECEIVED', request: '',
    items: [{ menuId: 1, quantity: 1, unitPrice: 3000 }],
  })),
  // 5: 손님A — 제조 중(PREPARING): 손님의 수정 · 취소가 409인지 확인
  { customerId: 1, pickupAt: '2030-01-20T13:00:00+09:00', status: 'PREPARING', request: '포장해 주세요',
    items: [{ menuId: 2, quantity: 1, unitPrice: 3500 }, { menuId: 7, quantity: 1, unitPrice: 4500 }] },
  // 6: 손님A — 접수(RECEIVED): 점주가 다음 단계로 변경
  { customerId: 1, pickupAt: '2030-01-21T10:00:00+09:00', status: 'RECEIVED', request: '',
    items: [{ menuId: 4, quantity: 2, unitPrice: 3000 }] },
];

async function main(): Promise<void> {
  if (await prisma.user.count() > 0) {
    console.log('이미 데이터가 있음 — npm run reset으로 초기화한 뒤 다시 실행');
    return;
  }
  const passwordHash = await bcrypt.hash(PASSWORD, SALT_ROUNDS);
  for (const u of users) {
    await prisma.user.create({ data: { ...u, passwordHash } });
  }
  for (const m of menus) {
    await prisma.menu.create({ data: m });
  }
  for (const o of orders) {
    let totalPrice = 0;
    for (const item of o.items) totalPrice += item.unitPrice * item.quantity;
    await prisma.order.create({
      data: {
        customerId: o.customerId, pickupAt: new Date(o.pickupAt), status: o.status,
        request: o.request, totalPrice, items: { create: o.items },
      },
    });
  }
  console.log(`초기 데이터 입력 완료: 사용자 ${users.length} · 메뉴 ${menus.length} · 주문 ${orders.length}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
