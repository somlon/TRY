// 주문 목록 화면 — 손님: 내 주문, 점주: 전체 주문 + 다음 단계 버튼(U-2). 상태 · 날짜 필터
import { api, el, won, kst, STATUS, NEXT, redirectIf401 } from './api.js';
import { renderNav } from './nav.js';

const rows = document.querySelector('#rows');
const msg = document.querySelector('#msg');
const user = await renderNav();
if (!user) location.href = '/login.html';
if (user?.role === 'OWNER') document.querySelector('#title').textContent = '주문 관리';
let params = new URLSearchParams();

async function load() {
  const result = await api('GET', `/orders?${params}`);
  if (redirectIf401(result)) return;
  if (!result.ok) { msg.textContent = result.data.message; return; }
  rows.replaceChildren();
  for (const order of result.data) {
    const tr = el('tr');
    const link = el('a', `#${order.id}`);
    link.href = `/order.html?id=${order.id}`;
    const menus = order.items.map((item) => `${item.menu.name}×${item.quantity}`).join(', ');
    const action = el('td');
    const next = NEXT[order.status];
    if (user.role === 'OWNER' && next) {
      const button = el('button', `→ ${STATUS[next]}`);
      button.addEventListener('click', () => changeStatus(order.id, next));
      action.append(button);
    }
    const first = el('td'); first.append(link);
    tr.append(first, el('td', kst(order.pickupAt)), el('td', `${menus}${user.role === 'OWNER' ? ` (${order.customer.name})` : ''}`),
      el('td', won(order.totalPrice)), el('td', STATUS[order.status]), action);
    rows.append(tr);
  }
  msg.textContent = result.data.length === 0 ? '주문이 없습니다' : '';
}

// 점주 — 다음 단계로만 변경(건너뛰기 · 되돌리기는 서버가 409)
async function changeStatus(id, status) {
  const result = await api('PATCH', `/orders/${id}/status`, { status });
  if (redirectIf401(result)) return;
  if (!result.ok) { msg.textContent = result.data.message; return; }
  load();
}

document.querySelector('#filter').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  params = new URLSearchParams();
  if (form.get('status')) params.set('status', form.get('status'));
  if (form.get('date')) params.set('date', form.get('date'));
  load();
});

if (user) load();
