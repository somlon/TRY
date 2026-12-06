// 주문 상세 · 수정 · 취소 화면 — 손님 본인의 접수(RECEIVED) 주문만 수정 · 취소(U-2)
import { api, el, won, kst, STATUS, toPickupAt, toLocalInput, redirectIf401 } from './api.js';
import { renderNav } from './nav.js';

const id = new URLSearchParams(location.search).get('id');
const detail = document.querySelector('#detail');
const form = document.querySelector('#edit-form');
const itemsBox = document.querySelector('#items');
const msg = document.querySelector('#msg');

const user = await renderNav();
await load();

async function load() {
  const result = await api('GET', `/orders/${id}`);
  if (redirectIf401(result)) return;
  if (!result.ok) {
    // 403: 남의 주문, 404: 없는 주문 — 이동하지 않고 안내만
    detail.textContent = result.status === 403 ? '본인 주문만 볼 수 있습니다' : result.data.message;
    form.hidden = true;
    return;
  }
  const order = result.data;
  detail.replaceChildren(el('h1', `주문 #${order.id}`), el('p', `상태: ${STATUS[order.status]}`),
    el('p', `픽업: ${kst(order.pickupAt)}`), el('p', `요청 사항: ${order.request || '없음'}`));
  const list = el('ul');
  for (const item of order.items) {
    list.append(el('li', `${item.menu.name} × ${item.quantity} (주문 당시 단가 ${won(item.unitPrice)})`));
  }
  detail.append(list, el('strong', `총 금액 ${won(order.totalPrice)}`));

  form.hidden = !(user?.role === 'CUSTOMER' && order.status === 'RECEIVED');
  form.elements.pickupAt.value = toLocalInput(order.pickupAt);
  form.elements.request.value = order.request;
  itemsBox.replaceChildren();
  for (const item of order.items) {
    const label = el('label', `${item.menu.name} 수량 `);
    const input = el('input');
    input.type = 'number'; input.min = '1'; input.value = item.quantity; input.dataset.menuId = item.menu.id;
    label.append(input);
    itemsBox.append(label);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const items = [...itemsBox.querySelectorAll('input')].map((input) => ({
    menuId: Number(input.dataset.menuId), quantity: Number(input.value),
  }));
  const result = await api('PATCH', `/orders/${id}`, {
    pickupAt: toPickupAt(form.elements.pickupAt.value), request: form.elements.request.value, items,
  });
  if (redirectIf401(result)) return;
  msg.className = result.ok ? 'msg ok' : 'msg';
  msg.textContent = result.ok ? '수정했습니다' : result.data.message;   // 400 · 409(시간대 · 상태 · 판매 중지)
  if (result.ok) load();
});

document.querySelector('#cancel').addEventListener('click', async () => {
  if (!confirm('주문을 취소할까요?')) return;
  const result = await api('DELETE', `/orders/${id}`);
  if (redirectIf401(result)) return;
  msg.className = result.ok ? 'msg ok' : 'msg';
  msg.textContent = result.ok ? '취소했습니다' : result.data.message;
  if (result.ok) load();
});
