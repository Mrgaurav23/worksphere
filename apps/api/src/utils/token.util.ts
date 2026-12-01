import { createHash } from "node:crypto";

// Token ko SHA-256 se hash karega
export function hashToken(token: string): string {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}
