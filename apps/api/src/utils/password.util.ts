import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

// Password ko securely hash karega
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

// Original password ko stored hash se compare karega
export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}
