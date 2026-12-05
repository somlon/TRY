// 공통 메뉴 — GET /auth/me로 로그인 상태를 확인해 링크와 로그아웃 버튼 표시 (14강)
import { api, el } from './api.js';

export async function renderNav() {
  const header = document.querySelector('header');
  const me = await api('GET', '/auth/me');
  const user = me.ok ? me.data : null;           // 401이면 로그아웃 상태
  const link = (href, text, className) => { const a = el('a', text, className); a.href = href; return a; };
  header.replaceChildren(link('/', '☕ 캠퍼스 카페 픽업', 'title'), link('/', '메뉴'));
  if (user) header.append(link('/orders.html', user.role === 'OWNER' ? '주문 관리' : '내 주문'));
  if (user?.role === 'OWNER') header.append(link('/menu-edit.html', '메뉴 등록'));
  if (user) {
    const logout = el('button', '로그아웃');
    logout.addEventListener('click', async () => {
      await api('POST', '/auth/logout');
      location.href = '/login.html';
    });
    header.append(el('span', `${user.name}(${user.role === 'OWNER' ? '점주' : '손님'})`, 'user'), logout);
  } else {
    header.append(el('span', '', 'user'), link('/login.html', '로그인'));
  }
  return user;
}
