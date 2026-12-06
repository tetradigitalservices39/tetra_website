// Lightweight, dependency-free admin gate.
// A server action verifies the password against ADMIN_PASSWORD and sets an
// httpOnly cookie whose value is an unguessable token derived from the secret.
// Middleware recomputes the same token and compares — so a forged `=1` cookie
// can't bypass it. Edge-safe: uses Web Crypto only (no Node/Prisma imports).

export const ADMIN_COOKIE = "tetra_admin";

// No built-in fallback: if ADMIN_PASSWORD is not set, nobody can log in.
function getSecret(): string {
  return process.env.ADMIN_PASSWORD || "";
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Token stored in the cookie after a successful login. */
export async function sessionToken(): Promise<string> {
  return sha256Hex(`${getSecret()}::tetra-admin-v1`);
}

/** Constant-ish check used by middleware and server actions. */
export async function isValidToken(token: string | undefined): Promise<boolean> {
  if (!token || !getSecret()) return false;
  const expected = await sessionToken();
  // length check first, then char compare (timing-safe-ish for edge runtime)
  if (token.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

export function checkPassword(candidate: string): boolean {
  const secret = getSecret();
  return Boolean(secret) && candidate === secret;
}
