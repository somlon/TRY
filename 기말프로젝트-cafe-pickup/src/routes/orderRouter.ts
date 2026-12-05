// orderRouter — app.ts에서 '/orders'에 장착. 모든 주문 요청은 로그인 필요
import { Router } from 'express';
import * as order from '../controllers/orderController.js';
import { requireLogin, requireRole } from '../middlewares/auth.js';
import { validateId } from '../middlewares/errorHandlers.js';

const router = Router();

router.use(requireLogin);                       // 이 Router의 모든 요청 — 로그인하지 않았으면 401

router.get('/', order.list);                    // 손님: 내 주문 / 점주: 전체 주문
router.get('/:id', validateId, order.getById);
router.post('/', requireRole('CUSTOMER'), order.create);
router.patch('/:id', requireRole('CUSTOMER'), validateId, order.update);
router.delete('/:id', requireRole('CUSTOMER'), validateId, order.cancel);
router.patch('/:id/status', requireRole('OWNER'), validateId, order.changeStatus);

export default router;
