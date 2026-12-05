// authRouter — app.ts에서 '/auth'에 장착
import { Router } from 'express';
import passport from '../passport.js';
import * as auth from '../controllers/authController.js';
import { requireLogin } from '../middlewares/auth.js';

const router = Router();

router.post('/signup', auth.signup);
router.post('/login', passport.authenticate('local'), auth.login);   // 실패하면 Passport가 401
router.post('/logout', requireLogin, auth.logout);
router.get('/me', requireLogin, auth.me);

export default router;
