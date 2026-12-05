// PrismaClient 생성 및 공유 — 서버 전체에서 하나만 사용 (11강)
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';
import { config } from './config.js';

// pg 드라이버 어댑터 — PostgreSQL(Supabase Session pooler) 연결 준비
const adapter = new PrismaPg({ connectionString: config.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
