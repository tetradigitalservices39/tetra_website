import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateTotals } from "@/lib/whatsapp";
import { offerDiscountPaise, phone10 } from "@/lib/offer";
import { recordVisitor } from "@/lib/visitor";
import type { CartLine } from "@/lib/types";

const lineSchema = z.object({
  productId: z.string(),
  name: z.string(),
  slug: z.string(),
  duration: z.string(),
  pricePaise: z.number().int().nonnegative(),
  imageUrl: z.string().default(""),
  quantity: z.number().int().positive(),
});

const bodySchema = z.object({
  reference: z.string().min(3).max(32),
  customerName: z.string().max(120).optional().default(""),
  phone: z.string().max(20).optional().default(""),
  lines: z.array(lineSchema).min(1),
  whatsappUrl: z.string().url(),
});

/**
 * Best-effort order record when a WhatsApp checkout starts. Also saves the
 * buyer's number in Leads. Never blocks the WhatsApp hand-off.
 */
export async function POST(req: Request) {
  let parsed;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid order payload" }, { status: 400 });
  }

  const lines = parsed.lines as CartLine[];
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, persisted: false, reference: parsed.reference });
  }

  try {
    const phone = phone10(parsed.phone);
    let discountPaise = 0;
    if (phone) {
      const v = await recordVisitor(phone, {
        interest: lines.map((l) => l.name).join(" + "),
        source: "cart",
        name: parsed.customerName,
      });
      if (v.eligible) discountPaise = offerDiscountPaise(calculateTotals(lines).subtotalPaise);
    }
    const totals = calculateTotals(lines, { discountPaise });
    await prisma.order.create({
      data: {
        reference: parsed.reference,
        customerName: [parsed.customerName, phone].filter(Boolean).join(" · "),
        totalPaise: totals.totalPaise,
        itemsJson: lines as unknown as object,
        whatsappUrl: parsed.whatsappUrl,
        status: "INITIATED",
      },
    });
    return NextResponse.json({ ok: true, persisted: true, reference: parsed.reference });
  } catch (err) {
    console.error("[checkout] persist failed:", err);
    return NextResponse.json({ ok: true, persisted: false, reference: parsed.reference });
  }
}
