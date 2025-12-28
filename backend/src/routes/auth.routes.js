import { Router } from "express";
import { z } from "zod";
import { User } from "../models/User.js";
import { Tenant } from "../models/Tenant.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { signJwtForUser } from "../utils/jwt.js";

const router = Router();

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
  role: z.enum(["admin", "user"]).optional()
});

router.post("/register", async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const body = RegisterSchema.parse(req.body);

    const t = await Tenant.findOne({ tenantId: tenant.tenantId });
    if (!t) return res.status(404).json({ error: "Tenant not found" });

    const passwordHash = await hashPassword(body.password);

    const user = await User.create({
      tenantId: tenant.tenantId,
      email: body.email.toLowerCase(),
      name: body.name || "",
      passwordHash,
      role: body.role || "user"
    });

    const token = signJwtForUser(user);
    res.json({ token, user: { id: user._id, email: user.email, role: user.role, tenantId: user.tenantId, name: user.name } });
  } catch (e) {
    // Duplicate key => nicer error
    if (String(e).includes("E11000")) return res.status(409).json({ error: "Email already exists for this tenant" });
    next(e);
  }
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

router.post("/login", async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const body = LoginSchema.parse(req.body);

    const user = await User.findOne({ tenantId: tenant.tenantId, email: body.email.toLowerCase() });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await verifyPassword(body.password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = signJwtForUser(user);
    res.json({ token, user: { id: user._id, email: user.email, role: user.role, tenantId: user.tenantId, name: user.name } });
  } catch (e) {
    next(e);
  }
});

export default router;
