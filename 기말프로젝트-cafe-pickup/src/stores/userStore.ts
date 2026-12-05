// userStore — 사용자 데이터 접근. HTTP를 모르고 데이터 · null만 반환 (13강)
import { prisma } from '../db.js';
import type { NewUser } from '../types.js';

// 응답 · req.user에 쓰는 필드 — passwordHash는 제외
const publicFields = { id: true, email: true, name: true, role: true } as const;

// 로그인 확인용 — 비밀번호 비교에 passwordHash가 필요하므로 전체 필드 조회
export function findByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

// deserializeUser용 — 세션의 사용자 id로 조회 (passwordHash 제외)
export function findById(id: number) {
  return prisma.user.findUnique({ where: { id }, select: publicFields });
}

// 회원가입 — 같은 이메일이면 고유 제약 위반(P2002) → errorHandler가 409
export function create(input: NewUser) {
  return prisma.user.create({ data: input, select: publicFields });
}
