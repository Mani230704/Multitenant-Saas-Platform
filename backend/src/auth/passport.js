import passport from "passport";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import dotenv from "dotenv";
import { User } from "../models/User.js";

dotenv.config();

export function authInit(app) {
  const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET
  };

  passport.use(new JwtStrategy(opts, async (payload, done) => {
    try {
      const user = await User.findById(payload.sub);
      if (!user) return done(null, false);

      // Enforce tenant match (critical for multi-tenancy security)
      if (payload.tenantId !== user.tenantId) return done(null, false);

      return done(null, user);
    } catch (e) {
      done(e, false);
    }
  }));

  app.use(passport.initialize());
}

export const requireAuth = passport.authenticate("jwt", { session: false });

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    if (req.user.role !== role) return res.status(403).json({ error: "Forbidden" });
    next();
  };
}
