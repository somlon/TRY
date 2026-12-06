// 점주 메뉴 등록 · 수정 화면 — ?id= 가 있으면 수정, 없으면 등록. 판매 여부도 여기서 변경
import { api, redirectIf401 } from './api.js';
import { renderNav } from './nav.js';

const id = new URLSearchParams(location.search).get('id');
const form = document.querySelector('#menu-form');
const msg = document.querySelector('#msg');
const remove = document.querySelector('#delete');

const user = await renderNav();
if (!user) location.href = '/login.html';
if (user && user.role !== 'OWNER') { msg.textContent = '점주만 메뉴를 관리할 수 있습니다'; form.hidden = true; }

if (id) {
  document.querySelector('#title').textContent = '메뉴 수정';
  remove.hidden = false;
  const result = await api('GET', `/menus/${id}`);
  if (result.ok) {
    const menu = result.data;
    form.elements.name.value = menu.name;
    form.elements.category.value = menu.category;
    form.elements.price.value = menu.price;
    form.elements.description.value = menu.description;
    form.elements.isAvailable.checked = menu.isAvailable;
  } else {
    msg.textContent = result.data.message;
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const body = {
    name: form.elements.name.value, category: form.elements.category.value,
    price: Number(form.elements.price.value), description: form.elements.description.value,
    isAvailable: form.elements.isAvailable.checked,
  };
  const result = id ? await api('PATCH', `/menus/${id}`, body) : await api('POST', '/menus', body);
  if (redirectIf401(result)) return;
  if (result.ok) { location.href = `/menu.html?id=${result.data.id}`; return; }
  msg.textContent = result.status === 403 ? '본인이 등록한 메뉴만 수정할 수 있습니다' : result.data.message;
});

remove.addEventListener('click', async () => {
  if (!confirm('메뉴를 삭제할까요?')) return;
  const result = await api('DELETE', `/menus/${id}`);
  if (redirectIf401(result)) return;
  if (result.ok) { location.href = '/'; return; }
  // 409 — 주문 이력이 있는 메뉴는 삭제 대신 '판매 중'을 해제해 판매 중지
  msg.textContent = result.status === 409 ? '주문 이력이 있는 메뉴는 삭제할 수 없습니다 — 판매 중지로 바꾸세요' : result.data.message;
});
