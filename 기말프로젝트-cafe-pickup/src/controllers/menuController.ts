// menuController — 메뉴 목록 · 상세(누구나), 등록 · 수정 · 삭제(점주, 수정 · 삭제는 등록한 점주 본인만)
import type { RequestHandler } from 'express';
import * as menuStore from '../stores/menuStore.js';
import { isMenuCategory } from '../types.js';
import type { IdParams, MenuBody, MenuChanges, MenuInput, MenuListOptions, MenuQuery } from '../types.js';

// ── 보조 함수 (export하지 않음)

function toRequiredText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text === '' ? null : text;
}

// 가격 — 0 이상의 정수(원)
function isPrice(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

// 검색어 — 생략하면 '', 문자열이 아니면(배열 등) null, 그 외에는 앞뒤 공백을 제거한 값
function toQueryText(value: unknown): string | null {
  if (value === undefined) return '';
  if (typeof value !== 'string') return null;
  return value.trim();
}

// ── 요청 처리 함수

// GET /menus?keyword=&category= — 이름 부분 일치 검색 + 분류 필터(R-4)
export const list: RequestHandler<{}, unknown, unknown, MenuQuery> = async (req, res) => {
  const { keyword, category } = req.query;
  const options: MenuListOptions = {};
  const keywordText = toQueryText(keyword);
  if (keywordText === null) {
    res.status(400).json({ message: 'keyword는 하나의 문자열이어야 합니다' });
    return;
  }
  if (keywordText !== '') options.keyword = keywordText;
  if (category !== undefined) {
    if (!isMenuCategory(category)) {
      res.status(400).json({ message: 'category는 COFFEE · TEA · BEVERAGE · DESSERT 중 하나' });
      return;
    }
    options.category = category;
  }
  res.json(await menuStore.findAll(options));
};

// GET /menus/:id
export const getById: RequestHandler<IdParams> = async (req, res) => {
  const menu = await menuStore.findById(Number(req.params.id));
  if (!menu) {
    res.status(404).json({ message: '메뉴 없음' });
    return;
  }
  res.json(menu);
};

// POST /menus — 점주만(Router의 requireRole). 등록한 점주가 메뉴의 주인(ownerId)
export const create: RequestHandler<{}, unknown, MenuBody | undefined> = async (req, res) => {
  const body: MenuBody = req.body ?? {};
  const name = toRequiredText(body.name);
  if (name === null || !isMenuCategory(body.category) || !isPrice(body.price)) {
    res.status(400).json({ message: 'name(필수) · category(분류) · price(0 이상 정수)를 확인하세요' });
    return;
  }
  const description = body.description === undefined ? '' : body.description;
  const isAvailable = body.isAvailable === undefined ? true : body.isAvailable;
  if (typeof description !== 'string' || typeof isAvailable !== 'boolean') {
    res.status(400).json({ message: 'description은 문자열, isAvailable은 true · false' });
    return;
  }
  const input: MenuInput = { name, category: body.category, price: body.price, description, isAvailable };
  res.status(201).json(await menuStore.create(req.user!.id, input));
};

// PATCH /menus/:id — 전달된 필드만 수정(판매 여부 포함). 등록한 점주 본인만(R-5)
export const update: RequestHandler<IdParams, unknown, MenuBody | undefined> = async (req, res) => {
  const id = Number(req.params.id);
  const body: MenuBody = req.body ?? {};
  const changes: MenuChanges = {};
  if (body.name !== undefined) {
    const name = toRequiredText(body.name);
    if (name === null) { res.status(400).json({ message: 'name은 빈 문자열일 수 없습니다' }); return; }
    changes.name = name;
  }
  if (body.category !== undefined) {
    if (!isMenuCategory(body.category)) { res.status(400).json({ message: '잘못된 category' }); return; }
    changes.category = body.category;
  }
  if (body.price !== undefined) {
    if (!isPrice(body.price)) { res.status(400).json({ message: 'price는 0 이상의 정수' }); return; }
    changes.price = body.price;
  }
  if (body.description !== undefined) {
    if (typeof body.description !== 'string') { res.status(400).json({ message: 'description은 문자열' }); return; }
    changes.description = body.description;
  }
  if (body.isAvailable !== undefined) {
    if (typeof body.isAvailable !== 'boolean') { res.status(400).json({ message: 'isAvailable은 true · false' }); return; }
    changes.isAvailable = body.isAvailable;
  }
  if (Object.keys(changes).length === 0) {
    res.status(400).json({ message: '수정할 필드가 없습니다' });
    return;
  }
  // 작성자 확인 순서(13강): 대상이 없으면 404 → 본인이 아니면 403
  const menu = await menuStore.findById(id);
  if (!menu) { res.status(404).json({ message: '메뉴 없음' }); return; }
  if (menu.ownerId !== req.user!.id) { res.status(403).json({ message: '본인이 등록한 메뉴만 수정할 수 있습니다' }); return; }

  const updated = await menuStore.update(id, changes);
  if (!updated) { res.status(404).json({ message: '메뉴 없음' }); return; }
  res.json(updated);
};

// DELETE /menus/:id — 등록한 점주 본인만. 주문 이력이 있으면 P2003 → errorHandler가 409(TBD-3)
export const remove: RequestHandler<IdParams> = async (req, res) => {
  const id = Number(req.params.id);
  const menu = await menuStore.findById(id);
  if (!menu) { res.status(404).json({ message: '메뉴 없음' }); return; }
  if (menu.ownerId !== req.user!.id) { res.status(403).json({ message: '본인이 등록한 메뉴만 삭제할 수 있습니다' }); return; }
  if (!(await menuStore.remove(id))) { res.status(404).json({ message: '메뉴 없음' }); return; }
  res.sendStatus(204);
};
