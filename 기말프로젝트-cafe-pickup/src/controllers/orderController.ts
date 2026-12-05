// orderController — 주문 등록 · 조회 · 수정 · 취소(손님 본인), 상태 단계 변경(점주)
// 고유 기능: U-1 픽업 시간대별 주문 수 제한 · U-2 상태 단계 변경과 수정 · 취소 제한 · U-3 판매 중지 차단과 금액 자동 계산
import type { RequestHandler } from 'express';
import * as orderStore from '../stores/orderStore.js';
import * as menuStore from '../stores/menuStore.js';
import { config } from '../config.js';
import { NEXT_STATUS, isOrderStatus } from '../types.js';
import type {
  IdParams, ItemInput, OrderBody, OrderChanges, OrderListOptions, OrderQuery, StatusBody,
} from '../types.js';

// ── 보조 함수 (export하지 않음) ───────────────────────────
// 규칙 위반은 { status, message }로 돌려주고, 응답은 요청 처리 함수가 보낸다

interface Rejection { status: number; message: string }
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

// 픽업 시각 해석 — ISO 형식 문자열을 Date로 바꾸고 시간대(SLOT_MINUTES) 시작 시각으로 내림. 형식이 틀리면 null
function parsePickupAt(value: unknown): Date | null {
  if (typeof value !== 'string') return null;
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return null;
  const slotMs = config.SLOT_MINUTES * 60 * 1000;
  return new Date(Math.floor(time / slotMs) * slotMs);
}

// 'HH:MM' → 하루 시작부터의 분
function toMinutes(hhmm: string): number {
  return Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
}

// U-1 — 픽업 시각 규칙: 현재 이후(400) · 영업시간 안(400) · 시간대 한도(409)
// 수정할 때는 자기 주문(excludeId)을 빼고 같은 시간대 주문 수를 센다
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

// 주문 항목 검사 — 비어 있지 않은 배열, menuId는 1 이상 정수, quantity는 1 이상 정수(R-7), 같은 메뉴 중복 불가
function parseItems(value: unknown): { menuId: number; quantity: number }[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const items: { menuId: number; quantity: number }[] = [];
  const seen = new Set<number>();
  for (const item of value) {
    if (typeof item !== 'object' || item === null) return null;
    const menuId: unknown = item.menuId;
    const quantity: unknown = item.quantity;
    if (typeof menuId !== 'number' || !Number.isInteger(menuId) || menuId < 1) return null;
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) return null;
    if (seen.has(menuId)) return null;
    seen.add(menuId);
    items.push({ menuId, quantity });
  }
  return items;
}

// U-3 — 메뉴가 있는지(404) · 판매 중인지(409) 확인하고, 주문 시점의 메뉴 가격을 단가로 복사해 총액 계산
// 클라이언트가 보낸 금액은 받지 않으므로 총액은 항상 서버 계산값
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

// 'YYYY-MM-DD'(한국 날짜) → 그날 0시~다음날 0시. 형식이 틀리면 null
function parseDateRange(value: string): { from: Date; to: Date } | null {
  if (value.length !== 10) return null;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);
  if (Number.isNaN(utc) || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  const from = new Date(utc - config.UTC_OFFSET_HOURS * HOUR_MS);
  return { from, to: new Date(from.getTime() + DAY_MS) };
}

// ── 요청 처리 함수 ────────────────────────────────────────

// GET /orders?status=&date= — 손님은 본인 주문만, 점주는 전체 주문(R-4 상태별 · 날짜별 필터)
export const list: RequestHandler<{}, unknown, unknown, OrderQuery> = async (req, res) => {
  const { status, date } = req.query;
  const options: OrderListOptions = {};
  if (req.user!.role === 'CUSTOMER') options.customerId = req.user!.id;
  if (status !== undefined) {
    if (!isOrderStatus(status)) {
      res.status(400).json({ message: 'status는 RECEIVED · PREPARING · READY · COMPLETED · CANCELED 중 하나' });
      return;
    }
    options.status = status;
  }
  if (date !== undefined) {
    const range = typeof date === 'string' ? parseDateRange(date) : null;
    if (!range) {
      res.status(400).json({ message: 'date는 YYYY-MM-DD 형식' });
      return;
    }
    options.from = range.from;
    options.to = range.to;
  }
  res.json(await orderStore.findAll(options));
};

// GET /orders/:id — 손님은 본인 주문만(403), 점주는 모든 주문
export const getById: RequestHandler<IdParams> = async (req, res) => {
  const order = await orderStore.findById(Number(req.params.id));
  if (!order) {
    res.status(404).json({ message: '주문 없음' });
    return;
  }
  if (req.user!.role === 'CUSTOMER' && order.customerId !== req.user!.id) {
    res.status(403).json({ message: '본인 주문만 조회할 수 있습니다' });
    return;
  }
  res.json(order);
};

// POST /orders — 손님만. { pickupAt, request?, items: [{ menuId, quantity }] }
export const create: RequestHandler<{}, unknown, OrderBody | undefined> = async (req, res) => {
  const body: OrderBody = req.body ?? {};
  const pickupAt = parsePickupAt(body.pickupAt);
  const items = parseItems(body.items);
  const request = body.request === undefined ? '' : body.request;
  if (pickupAt === null || items === null || typeof request !== 'string') {
    res.status(400).json({ message: 'pickupAt(ISO 시각) · items(메뉴 id와 1 이상 정수 수량) · request(문자열)를 확인하세요' });
    return;
  }
  const rejected = await checkPickupAt(pickupAt);          // U-1
  if (rejected) {
    res.status(rejected.status).json({ message: rejected.message });
    return;
  }
  const priced = await priceItems(items);                  // U-3
  if ('status' in priced) {
    res.status(priced.status).json({ message: priced.message });
    return;
  }
  const order = await orderStore.create({
    pickupAt, request: request.trim(), customerId: req.user!.id, totalPrice: priced.totalPrice, items: priced.items,
  });
  res.status(201).json(order);
};

// PATCH /orders/:id — 손님 본인만. 픽업 시각 · 요청 사항 · 메뉴별 수량 중 전달된 것만 수정
export const update: RequestHandler<IdParams, unknown, OrderBody | undefined> = async (req, res) => {
  const id = Number(req.params.id);
  const body: OrderBody = req.body ?? {};
  if (body.pickupAt === undefined && body.request === undefined && body.items === undefined) {
    res.status(400).json({ message: 'pickupAt · request · items 중 하나 이상 필요합니다' });
    return;
  }
  const changes: OrderChanges = {};
  let pickupAt: Date | null = null;
  let items: { menuId: number; quantity: number }[] | null = null;
  if (body.pickupAt !== undefined) {
    pickupAt = parsePickupAt(body.pickupAt);
    if (pickupAt === null) { res.status(400).json({ message: 'pickupAt은 ISO 형식 시각' }); return; }
  }
  if (body.items !== undefined) {
    items = parseItems(body.items);
    if (items === null) { res.status(400).json({ message: 'items는 메뉴 id와 1 이상 정수 수량의 배열' }); return; }
  }
  if (body.request !== undefined) {
    if (typeof body.request !== 'string') { res.status(400).json({ message: 'request는 문자열' }); return; }
    changes.request = body.request.trim();
  }

  // 작성자 확인(13강): 대상이 없으면 404 → 본인 주문이 아니면 403
  const order = await orderStore.findById(id);
  if (!order) { res.status(404).json({ message: '주문 없음' }); return; }
  if (order.customerId !== req.user!.id) { res.status(403).json({ message: '본인 주문만 수정할 수 있습니다' }); return; }
  // U-2 — 접수(RECEIVED) 상태에서만 손님이 수정 가능. 제조가 시작되면 409
  if (order.status !== 'RECEIVED') {
    res.status(409).json({ message: `접수 상태에서만 수정할 수 있습니다(현재 ${order.status})` });
    return;
  }
  if (pickupAt !== null) {
    const rejected = await checkPickupAt(pickupAt, id);    // U-1 — 자기 주문은 빼고 센다
    if (rejected) { res.status(rejected.status).json({ message: rejected.message }); return; }
    changes.pickupAt = pickupAt;
  }
  if (items !== null) {
    const priced = await priceItems(items);                // U-3 — 수정 시점 가격으로 다시 계산
    if ('status' in priced) { res.status(priced.status).json({ message: priced.message }); return; }
    changes.items = priced.items;
    changes.totalPrice = priced.totalPrice;
  }
  const updated = await orderStore.update(id, changes);
  if (!updated) { res.status(404).json({ message: '주문 없음' }); return; }
  res.json(updated);
};

// DELETE /orders/:id — 손님 본인만. 행을 지우지 않고 상태를 CANCELED로 바꿈(TBD-4) → 시간대 개수에서 빠짐
export const cancel: RequestHandler<IdParams> = async (req, res) => {
  const id = Number(req.params.id);
  const order = await orderStore.findById(id);
  if (!order) { res.status(404).json({ message: '주문 없음' }); return; }
  if (order.customerId !== req.user!.id) { res.status(403).json({ message: '본인 주문만 취소할 수 있습니다' }); return; }
  // U-2 — 접수(RECEIVED) 상태에서만 취소 가능
  if (order.status !== 'RECEIVED') {
    res.status(409).json({ message: `접수 상태에서만 취소할 수 있습니다(현재 ${order.status})` });
    return;
  }
  if (!(await orderStore.updateStatus(id, 'CANCELED'))) { res.status(404).json({ message: '주문 없음' }); return; }
  res.sendStatus(204);
};

// PATCH /orders/:id/status — 점주만. { status } 가 현재 상태의 바로 다음 단계일 때만 변경(U-2)
// RECEIVED → PREPARING → READY → COMPLETED. 건너뛰기 · 되돌리기 · 완료/취소된 주문 변경은 409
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
  const updated = await orderStore.updateStatus(id, next);
  if (!updated) { res.status(404).json({ message: '주문 없음' }); return; }
  res.json(updated);
};
