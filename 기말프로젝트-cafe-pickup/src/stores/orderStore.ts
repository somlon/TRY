// orderStore — 주문 데이터 접근. HTTP를 모르고 데이터 · null · boolean만 반환
import { prisma } from '../db.js';
import { Prisma } from '../generated/prisma/client.js';
import { isPrismaError } from './prismaError.js';
import type { NewOrder, OrderChanges, OrderListOptions, OrderStatus } from '../types.js';

// 응답에 포함할 관계 데이터 — 주문 항목(메뉴 이름 · 분류)과 손님 이름
const orderInclude = {
  items: { orderBy: { id: 'asc' }, include: { menu: { select: { id: true, name: true, category: true } } } },
  customer: { select: { id: true, name: true } },
} as const;

// 목록 — 손님은 customerId 조건으로 본인 주문만, 점주는 조건 없이 전체 (R-4: 상태 · 날짜 필터)
export function findAll(options: OrderListOptions) {
  const where: Prisma.OrderWhereInput = {};
  if (options.customerId !== undefined) where.customerId = options.customerId;
  if (options.status !== undefined) where.status = options.status;
  if (options.from !== undefined && options.to !== undefined) {
    where.pickupAt = { gte: options.from, lt: options.to };   // 그 날짜의 픽업 주문
  }
  return prisma.order.findMany({ where, orderBy: { id: 'asc' }, include: orderInclude });
}

export function findById(id: number) {
  return prisma.order.findUnique({ where: { id }, include: orderInclude });
}

// U-1 — 같은 픽업 시간대의 취소되지 않은 주문 수. 수정할 때는 자기 주문(excludeId)을 빼고 센다
export function countActiveInSlot(pickupAt: Date, excludeId?: number): Promise<number> {
  const where: Prisma.OrderWhereInput = { pickupAt, status: { not: 'CANCELED' } };
  if (excludeId !== undefined) where.id = { not: excludeId };
  return prisma.order.count({ where });
}

// 등록 — 주문과 주문 항목(주문 당시 단가 포함)을 중첩 생성으로 한 번에 저장
export function create(input: NewOrder) {
  return prisma.order.create({
    data: {
      pickupAt: input.pickupAt,
      request: input.request,
      status: 'RECEIVED',
      totalPrice: input.totalPrice,
      customerId: input.customerId,
      items: { create: input.items },
    },
    include: orderInclude,
  });
}

// 수정 — 전달된 필드만 변경. items가 오면 기존 항목을 모두 지우고 새 항목으로 교체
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

// 상태 변경 — 취소(CANCELED)와 점주의 단계 변경에 함께 사용
export async function updateStatus(id: number, status: OrderStatus) {
  try {
    return await prisma.order.update({ where: { id }, data: { status }, include: orderInclude });
  } catch (err) {
    if (isPrismaError(err, 'P2025')) return null;
    throw err;
  }
}
