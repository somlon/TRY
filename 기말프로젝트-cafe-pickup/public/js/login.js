// 로그인 · 회원가입 화면 — 성공하면 메뉴 목록으로 이동, 실패하면 안내 문구 (14강)
import { api } from './api.js';
import { renderNav } from './nav.js';

const msg = document.querySelector('#msg');
renderNav();

document.querySelector('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault();                               // 웹페이지 이동 대신 fetch로 요청
  const form = new FormData(event.target);
  const result = await api('POST', '/auth/login', { email: form.get('email'), password: form.get('password') });
  if (result.ok) {
    location.href = '/';                                // 세션 쿠키가 저장된 뒤 이동
    return;
  }
  msg.textContent = result.status === 401 ? '이메일 또는 비밀번호가 올바르지 않습니다' : '로그인 실패';
});

document.querySelector('#signup-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  const result = await api('POST', '/auth/signup', {
    email: form.get('email'), password: form.get('password'), name: form.get('name'),
  });
  if (result.ok) {
    msg.className = 'msg ok';
    msg.textContent = '회원가입 완료 — 위에서 로그인하세요';
    event.target.reset();
    return;
  }
  msg.className = 'msg';
  msg.textContent = result.status === 409 ? '이미 가입한 이메일입니다' : result.data.message;
});
