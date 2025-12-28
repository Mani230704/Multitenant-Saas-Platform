import jwt from "jsonwebtoken";

export function signJwtForUser(user) {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign(
    { tenantId: user.tenantId, role: user.role },
    secret,
    { subject: String(user._id), expiresIn }
  );
}
