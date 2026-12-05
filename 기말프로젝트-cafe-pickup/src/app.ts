// 애플리케이션 진입점 — 공통 미들웨어 등록, Router 장착, 404, 에러 처리 (8 · 9 · 10 · 13 · 14강)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import morgan from 'morgan';
import session from 'express-session';
import passport from './passport.js';
import { config } from './config.js';
import authRouter from './routes/authRouter.js';
import menuRouter from './routes/menuRouter.js';
import orderRouter from './routes/orderRouter.js';
import { notFound, errorHandler } from './middlewares/errorHandlers.js';

const app = express();
const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

app.use(morgan('dev'));                          // 요청 로그
app.use(express.static(publicDir));              // 화면(HTML · CSS · JS) — 14강
app.use(express.json());                         // JSON 본문
app.use(session({                                // 세션 — 로그인 상태 유지(10강)
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.initialize());                  // Passport 준비(13강)
app.use(passport.session());                     // 세션의 사용자 id로 req.user 복원

app.use('/auth', authRouter);
app.use('/menus', menuRouter);
app.use('/orders', orderRouter);
app.use(notFound);                               // 404
app.use(errorHandler);                           // 에러 처리 — 맨 마지막

app.listen(config.PORT, () => {
  console.log(`http://localhost:${config.PORT}에서 대기 중`);
});
