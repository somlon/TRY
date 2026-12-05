// 환경 변수 읽기와 검증 — 서버 시작 시 필수값이 없으면 시작하지 않음 (10 · 11 · 13강)
const PORT = Number(process.env.PORT ?? 3000);
const SESSION_SECRET = process.env.SESSION_SECRET;
const DATABASE_URL = process.env.DATABASE_URL;

if (!SESSION_SECRET || !DATABASE_URL) {
  throw new Error('.env에 SESSION_SECRET · DATABASE_URL 필요');
}

// 고유 기능 U-1 설정 — .env에 없으면 기본값 사용
const MAX_ORDERS_PER_SLOT = Number(process.env.MAX_ORDERS_PER_SLOT ?? 5);
const SLOT_MINUTES = Number(process.env.SLOT_MINUTES ?? 10);
const OPEN_TIME = process.env.OPEN_TIME ?? '09:00';
const CLOSE_TIME = process.env.CLOSE_TIME ?? '22:00';
const UTC_OFFSET_HOURS = Number(process.env.UTC_OFFSET_HOURS ?? 9);

export const config = {
  PORT, SESSION_SECRET, DATABASE_URL,
  MAX_ORDERS_PER_SLOT, SLOT_MINUTES, OPEN_TIME, CLOSE_TIME, UTC_OFFSET_HOURS,
};
