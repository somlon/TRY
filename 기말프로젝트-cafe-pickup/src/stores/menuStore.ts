// menuStore — 메뉴 데이터 접근. HTTP를 모르고 데이터 · null · boolean만 반환
import { prisma } from '../db.js';
import { Prisma, type Menu } from '../generated/prisma/client.js';
import { isPrismaError } from './prismaError.js';
import type { MenuChanges, MenuInput, MenuListOptions } from '../types.js';

// 목록 — 이름 부분 일치(대소문자 무시) · 분류 조건, id 오름차순 (R-4)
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

export function findById(id: number) {
  return prisma.menu.findUnique({
    where: { id },
    include: { owner: { select: { id: true, name: true } } },
  });
}

// 주문 등록 · 수정 시 메뉴 여러 개의 가격 · 판매 여부를 한 번에 조회
export function findManyByIds(ids: number[]): Promise<Menu[]> {
  return prisma.menu.findMany({ where: { id: { in: ids } } });
}

export function create(ownerId: number, input: MenuInput): Promise<Menu> {
  return prisma.menu.create({ data: { ...input, ownerId } });
}

export async function update(id: number, changes: MenuChanges): Promise<Menu | null> {
  try {
    return await prisma.menu.update({ where: { id }, data: changes });
  } catch (err) {
    if (isPrismaError(err, 'P2025')) return null;   // 대상 메뉴 없음
    throw err;
  }
}

// 삭제 — 없으면(P2025) false. 주문 이력이 있으면 외래키 제약(P2003)이 발생하고,
// 이 오류는 다시 던져 errorHandler가 409로 응답한다 (TBD-3: 주문 이력이 있는 메뉴는 삭제 차단)
export async function remove(id: number): Promise<boolean> {
  try {
    await prisma.menu.delete({ where: { id } });
    return true;
  } catch (err) {
    if (isPrismaError(err, 'P2025')) return false;
    throw err;
  }
}
