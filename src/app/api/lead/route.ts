import { NextResponse } from "next/server";
import { z } from "zod";
import { phone10, type VisitorInfo } from "@/lib/offer";
import { recordVisitor } from "@/lib/visitor";

const bodySchema = z.object({
  phone: z.string().min(6).max(20),
  interest: z.string().max(120).optional(),
  source: z.string().max(40).optional(),
});

/**
 * Called when a visitor gives their WhatsApp number (10% OFF popup) and on
 * return visits. Saves the number in Leads and answers who they are.
 */
export async function POST(req: Request) {
  let body;
  try {
    body = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
  const phone = phone10(body.phone);
  if (!phone) {
    return NextResponse.json({ ok: false, error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
  }

  const fallback: VisitorInfo = { phone, kind: "new", eligible: true, expired: [], active: [] };
  if (!process.env.DATABASE_URL) return NextResponse.json({ ok: true, persisted: false, visitor: fallback });

  try {
    const visitor = await recordVisitor(phone, { interest: body.interest, source: body.source });
    return NextResponse.json({ ok: true, persisted: true, visitor });
  } catch (err) {
    console.error("[lead] persist failed:", err);
    return NextResponse.json({ ok: true, persisted: false, visitor: fallback });
  }
}
