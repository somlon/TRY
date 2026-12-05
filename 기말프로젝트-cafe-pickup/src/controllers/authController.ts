// authController — 회원가입 · 로그인 · 로그아웃 · 내 정보 (13강)
import type { RequestHandler } from 'express';
import bcrypt from 'bcrypt';
import * as userStore from '../stores/userStore.js';
import type { SignupBody } from '../types.js';

// ── 보조 함수 · 상수 (export하지 않음)
const SALT_ROUNDS = 10;       // bcrypt 비용 인자
const PASSWORD_MIN = 8;       // 비밀번호 최소 길이

// 문자열이면 앞뒤 공백을 제거해 반환, 문자열이 아니거나 비어 있으면 null
function toRequiredText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text === '' ? null : text;
}

// ── 요청 처리 함수

// POST /auth/signup — 비밀번호는 bcrypt 해시로만 저장. 회원가입은 항상 손님(CUSTOMER)
export const signup: RequestHandler<{}, unknown, SignupBody | undefined> = async (req, res) => {
  const body: SignupBody = req.body ?? {};
  const email = toRequiredText(body.email);
  const name = toRequiredText(body.name);
  const password = body.password;
  if (email === null || name === null || typeof password !== 'string') {
    res.status(400).json({ message: 'email · password · name은 필수입니다' });
    return;
  }
  if (!email.includes('@')) {
    res.status(400).json({ message: 'email 형식이 올바르지 않습니다' });
    return;
  }
  if (password.length < PASSWORD_MIN) {
    res.status(400).json({ message: `password는 ${PASSWORD_MIN}자 이상이어야 합니다` });
    return;
  }
  // 평문 비밀번호를 해시로 바꿔 저장 — 같은 이메일이면 P2002 → errorHandler가 409
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userStore.create({ email, passwordHash, name, role: 'CUSTOMER' });
  res.status(201).json(user);
};

// POST /auth/login — passport.authenticate('local')이 성공한 뒤에만 실행(실패는 Passport가 401)
export const login: RequestHandler = (req, res) => {
  res.json(req.user);
};

// POST /auth/logout — 세션의 로그인 정보 삭제
export const logout: RequestHandler = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      next(err);
      return;
    }
    res.sendStatus(204);
  });
};

// GET /auth/me — 화면이 로그인 상태와 역할을 확인할 때 사용(14강)
export const me: RequestHandler = (req, res) => {
  res.json(req.user);
};
