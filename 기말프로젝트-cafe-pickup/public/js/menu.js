// 메뉴 상세 · 주문하기 화면 — 손님만 주문, 등록한 점주에게만 수정 링크
import { api, el, won, CATEGORY, toPickupAt, redirectIf401 } from './api.js';
import { renderNav } from './nav.js';

const id = new URLSearchParams(location.search).get('id');
const detail = document.querySelector('#detail');
const form = document.querySelector('#order-form');
const msg = document.querySelector('#msg');

const [user, result] = await Promise.all([renderNav(), api('GET', `/menus/${id}`)]);   // 두 요청을 함께
if (!result.ok) {
  detail.textContent = result.status === 404 ? '메뉴가 없습니다' : result.data.message;
} else {
  const menu = result.data;
  const title = el('h1', menu.name);
  if (!menu.isAvailable) title.append(el('span', '판매 중지', 'badge off'));
  detail.append(title, el('p', `${CATEGORY[menu.category]} · ${won(menu.price)}`), el('p', menu.description),
    el('small', `등록한 점주: ${menu.owner.name}`));
  if (user?.role === 'OWNER' && user.id === menu.ownerId) {
    const edit = el('a', '메뉴 수정');
    edit.href = `/menu-edit.html?id=${menu.id}`;
    detail.append(el('br'), edit);
  }
  form.hidden = !(user?.role === 'CUSTOMER' && menu.isAvailable);
  if (!user) msg.textContent = '주문하려면 로그인하세요';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const created = await api('POST', '/orders', {
    pickupAt: toPickupAt(data.get('pickupAt')),
    request: data.get('request'),
    items: [{ menuId: Number(id), quantity: Number(data.get('quantity')) }],
  });
  if (redirectIf401(created)) return;
  if (created.ok) {
    location.href = `/order.html?id=${created.data.id}`;
    return;
  }
  msg.textContent = created.data.message;               // 400 시각 · 수량, 409 시간대 가득 · 판매 중지
});
