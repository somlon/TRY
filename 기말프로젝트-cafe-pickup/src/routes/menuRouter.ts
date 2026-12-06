// menuRouter — app.ts에서 '/menus'에 장착. 조회는 누구나, 등록 · 수정 · 삭제는 점주(OWNER)만
import { Router } from 'express';
import * as menu from '../controllers/menuController.js';
import { requireLogin, requireRole } from '../middlewares/auth.js';
import { validateId } from '../middlewares/errorHandlers.js';

const router = Router();
const ownerOnly = [requireLogin, requireRole('OWNER')];   // 401 → 403 순서

router.get('/', menu.list);
router.get('/:id', validateId, menu.getById);
router.post('/', ...ownerOnly, menu.create);
router.patch('/:id', ...ownerOnly, validateId, menu.update);
router.delete('/:id', ...ownerOnly, validateId, menu.remove);

export default router;
