// Passport 설정 — 이메일 · 비밀번호 로그인(LocalStrategy)과 세션 저장 · 복원 (13강)
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcrypt';
import * as userStore from './stores/userStore.js';

passport.use(new LocalStrategy(
  { usernameField: 'email' },   // 기본값 username 대신 email을 아이디로 사용
  async (email, password, done) => {
    try {
      const user = await userStore.findByEmail(email);
      if (!user) return done(null, false);                          // 없는 이메일 → 401
      const ok = await bcrypt.compare(password, user.passwordHash); // 해시와 비교
      if (!ok) return done(null, false);                            // 비밀번호 불일치 → 401
      // 성공 — passwordHash를 제외하고 req.user에 전달
      done(null, { id: user.id, email: user.email, name: user.name, role: user.role });
    } catch (err) {
      done(err);
    }
  },
));

// 세션에는 사용자 id만 저장
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// 요청마다 세션의 id로 사용자를 조회하여 req.user에 저장
passport.deserializeUser(async (id: number, done) => {
  try {
    const user = await userStore.findById(id);
    done(null, user ?? false);   // 없으면 로그아웃 상태
  } catch (err) {
    done(err);
  }
});

export default passport;
