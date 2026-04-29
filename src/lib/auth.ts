import bcrypt from "bcryptjs";

export function verifyAdminPassword(plain: string): boolean {
  const hash = import.meta.env.ADMIN_PASSWORD_HASH;
  if (hash && typeof hash === "string") {
    try {
      return bcrypt.compareSync(plain, hash);
    } catch {
      return false;
    }
  }
  const plainEnv = import.meta.env.ADMIN_PASSWORD;
  if (plainEnv && typeof plainEnv === "string") {
    return plain === plainEnv;
  }
  return false;
}
