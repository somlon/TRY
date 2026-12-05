// 404 · 에러 처리 미들웨어 (8 · 9 · 12강)
import type { RequestHandler, ErrorRequestHandler } from 'express';
import { Prisma } from '../generated/prisma/client.js';

// 경로의 :id가 1 이상의 정수인지 검사 — 아니면 400
export const validateId: RequestHandler<{ id: string }> = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ message: '잘못된 id' });
    return;
  }
  next();
};

// 어떤 Router도 응답하지 않은 요청
export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: `Cannot ${req.method} ${req.path}` });
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // 응답을 이미 보내기 시작했으면 Express 기본 처리기에 넘김
  if (res.headersSent) {
    next(err);
    return;
  }
  console.error(err);

  // express.json()이 본문을 해석하지 못하면 SyntaxError → 클라이언트 잘못(400)
  if (err instanceof SyntaxError) {
    res.status(400).json({ message: '잘못된 JSON 본문' });
    return;
  }

  // Prisma 오류 — 응답에는 오류 코드만 전달(메시지 원문에는 테이블 · 질의 등 내부 정보가 있음)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {   // 고유 제약 위반 — 이미 가입한 이메일
      res.status(409).json({ message: '이미 등록된 데이터', code: err.code });
      return;
    }
    if (err.code === 'P2003') {   // 외래키 제약 위반 — 주문 이력이 있는 메뉴 삭제
      res.status(409).json({ message: '다른 데이터가 참조하고 있어 처리할 수 없음', code: err.code });
      return;
    }
    res.status(500).json({ message: '데이터베이스 요청 오류', code: err.code });
    return;
  }

  const message = err instanceof Error ? err.message : '알 수 없는 오류';
  res.status(500).json({ message });
};
