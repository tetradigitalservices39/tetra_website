// AES-256-GCM encryption for stock account passwords (server-only).
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

function key(): Buffer {
  const secret = process.env.STOCK_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("STOCK_SECRET is missing or too short (min 16 chars). Set it in .env / Vercel.");
  }
  return createHash("sha256").update(secret).digest();
}

/** Returns "v1:<iv>:<tag>:<ciphertext>" (base64 parts). Empty input stays empty. */
export function encryptSecret(plain: string): string {
  if (!plain) return "";
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv.toString("base64"), c.getAuthTag().toString("base64"), enc.toString("base64")].join(":");
}

export function decryptSecret(blob: string): string {
  if (!blob) return "";
  const [v, iv, tag, data] = blob.split(":");
  if (v !== "v1" || !iv || !tag || !data) throw new Error("Unknown secret format");
  const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(data, "base64")), d.final()]).toString("utf8");
}
