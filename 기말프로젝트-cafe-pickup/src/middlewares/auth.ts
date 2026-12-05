// 인증 · 인가 미들웨어 — 로그인 확인(401) 다음에 역할 확인(403) (13강: 인증 다음 인가)
import type { RequestHandler } from 'express';
import type { Role } from '../types.js';

// 로그인한 사용자의 요청만 다음 함수로 전달
export const requireLogin: RequestHandler<{}> = (req, res, next) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ message: '로그인 필요' });
    return;
  }
  next();
};

// 역할 확인 — 점주 전용(메뉴 관리 · 상태 변경), 손님 전용(주문 등록 · 수정 · 취소) 기능 보호
// requireLogin 뒤에 장착하므로 req.user가 있음
export function requireRole(role: Role): RequestHandler<{}> {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      res.status(403).json({ message: '권한 없음' });
      return;
    }
    next();
  };
}
