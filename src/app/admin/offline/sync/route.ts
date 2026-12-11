import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getKaam, saveKaam } from "@/lib/kaam";

export const dynamic = "force-dynamic";

const QUEUE_KINDS = ["leads", "followup", "renew", "expired", "winback"] as const;
type QueueKind = (typeof QUEUE_KINDS)[number];

/** What the phone did while offline, sent once it can reach the Mac again. */
type OfflineEvent =
  | { t: "open"; kind: QueueKind; id: string; phone: string; at: number }
  | { t: "kaam-open"; id: string; phone: string; at: number }
  | { t: "kaam-done"; id: string; done: boolean; at: number };

function when(at: unknown) {
  const n = Number(at);
  const now = Date.now();
  // Offline taps can be days old, but never in the future.
  return new Date(Number.isFinite(n) && n > now - 30 * 86400000 && n <= now ? n : now);
}

async function logOnce(kind: string, phone: string, refId: string, at: Date) {
  const digits = phone.replace(/\D/g, "").slice(0, 15);
  if (!digits) return;
  // The phone may send the same tap twice if the first reply got lost.
  const dup = await prisma.messageLog.findFirst({
    where: { kind, phone: digits, refId, createdAt: { gte: new Date(at.getTime() - 60000), lte: new Date(at.getTime() + 60000) } },
    select: { id: true },
  });
  if (!dup) await prisma.messageLog.create({ data: { kind, phone: digits, refId, createdAt: at } });
}

export async function POST(req: Request) {
  let events: OfflineEvent[];
  try {
    const body = (await req.json()) as { events?: OfflineEvent[] };
    events = Array.isArray(body.events) ? body.events.slice(0, 2000) : [];
  } catch {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }

  let applied = 0;
  const kaamChanges = new Map<string, { done: boolean; at: number }>();
  const apply = async (e: OfflineEvent) => {
    const at = when(e.at);
    if (e.t === "open" && QUEUE_KINDS.includes(e.kind)) {
      if (e.kind === "leads" || e.kind === "followup") {
        await prisma.lead.updateMany({ where: { id: e.id, status: { in: ["NEW", "CONTACTED"] } }, data: { status: "CONTACTED", contactedAt: at } });
      } else {
        await prisma.sale.updateMany({ where: { id: e.id }, data: { remindedAt: at } });
      }
      await logOnce(e.kind, e.phone, e.id, at);
      applied++;
    } else if (e.t === "kaam-open") {
      await logOnce("kaam", e.phone, e.id, at);
      applied++;
    } else if (e.t === "kaam-done") {
      kaamChanges.set(e.id, { done: Boolean(e.done), at: at.getTime() });
      applied++;
    }
  };
  const valid = events.filter((e) => e && typeof e === "object" && typeof (e as { id?: unknown }).id === "string");
  // A few at a time, so a long offline day still syncs before the phone gives up waiting.
  for (let i = 0; i < valid.length; i += 8) await Promise.all(valid.slice(i, i + 8).map(apply));

  if (kaamChanges.size) {
    const list = await getKaam();
    for (const item of list.items) {
      const c = kaamChanges.get(item.id);
      // A tap older than the item's last change (a new list, or a later tap on the Mac) is stale: skip it.
      if (c && c.at > (item.changedAt ?? 0)) {
        item.done = c.done;
        item.changedAt = c.at;
        delete item.auto;
      }
    }
    await saveKaam(list);
  }

  for (const p of ["/admin", "/admin/kaam", "/admin/send", "/admin/logs", "/admin/leads", "/admin/sales"]) revalidatePath(p);
  return NextResponse.json({ ok: true, applied });
}
