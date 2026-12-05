// fetch 공통 함수 — JSON 요청 · 응답과 상태 코드 판별 (14강 api.js)
export async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(url, options);            // 같은 출처라 세션 쿠키가 자동 전송됨
  } catch {
    return { ok: false, status: 0, data: { message: '서버에 연결할 수 없습니다' } };   // 네트워크 오류
  }
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };   // JSON이 아닌 응답(예: Passport 로그인 실패의 'Unauthorized')
  }
  return { ok: res.ok, status: res.status, data };
}

// 401이면 로그인 화면으로 이동 — 이동했으면 true
export function redirectIf401(result) {
  if (result.status === 401) {
    location.href = '/login.html';
    return true;
  }
  return false;
}

export const CATEGORY = { COFFEE: '커피', TEA: '차', BEVERAGE: '음료', DESSERT: '디저트' };
export const STATUS = { RECEIVED: '접수', PREPARING: '제조 중', READY: '픽업 대기', COMPLETED: '완료', CANCELED: '취소' };
export const NEXT = { RECEIVED: 'PREPARING', PREPARING: 'READY', READY: 'COMPLETED' };

export const won = (n) => `${n.toLocaleString('ko-KR')}원`;
export const kst = (iso) => new Date(iso).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium', timeStyle: 'short' });
// <input type="datetime-local"> 값('2030-01-15T10:00') → 한국 시각 ISO 문자열
export const toPickupAt = (local) => `${local}:00+09:00`;
// ISO → datetime-local 값(한국 시각)
export const toLocalInput = (iso) => new Date(new Date(iso).getTime() + 9 * 3600000).toISOString().slice(0, 16);

// 요소 생성 — 사용자 입력은 textContent로 넣어 XSS를 막음 (14강)
export function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
