// 메뉴 목록 화면 — 이름 검색 · 분류 필터(URLSearchParams로 쿼리 문자열 생성)
import { api, el, won, CATEGORY } from './api.js';
import { renderNav } from './nav.js';

const list = document.querySelector('#list');
const msg = document.querySelector('#msg');
renderNav();

async function load(params) {
  const result = await api('GET', `/menus?${params}`);
  if (!result.ok) {
    msg.textContent = result.data.message;
    return;
  }
  msg.textContent = result.data.length === 0 ? '조건에 맞는 메뉴가 없습니다' : '';
  list.replaceChildren();
  for (const menu of result.data) {
    const card = el('a', undefined, 'card');
    card.href = `/menu.html?id=${menu.id}`;
    const name = el('strong', menu.name);
    if (!menu.isAvailable) name.append(el('span', '판매 중지', 'badge off'));
    card.append(name, el('div', `${CATEGORY[menu.category]} · ${won(menu.price)}`), el('small', menu.description));
    list.append(card);
  }
}

document.querySelector('#filter').addEventListener('submit', (event) => {
  event.preventDefault();
  const params = new URLSearchParams();
  const form = new FormData(event.target);
  if (form.get('keyword')) params.set('keyword', form.get('keyword'));
  if (form.get('category')) params.set('category', form.get('category'));
  load(params);
});

load(new URLSearchParams());
