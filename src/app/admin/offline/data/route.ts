import { NextResponse } from "next/server";
import { getKaam } from "@/lib/kaam";
import { loadLeads, loadSales, loadWinback } from "@/lib/send-queue";

export const dynamic = "force-dynamic";

/**
 * Everything the phone needs to work offline: today's Kaam list and the Bhejo lists
 * for people who already know us (no new numbers: those keep the 2-minute timer online).
 * The phone saves this and builds the messages itself.
 */
export async function GET() {
  const now = new Date();
  const [kaam, renew, expired, winback, followup, leads] = await Promise.all([
    getKaam(),
    loadSales("renew", now),
    loadSales("expired", now),
    loadWinback(now),
    loadLeads("followup", "", now),
    loadLeads("leads", "", now),
  ]);
  const old = <T extends { isNew: boolean }>(l: T[]) => l.filter((i) => !i.isNew);
  return NextResponse.json(
    {
      at: now.getTime(),
      kaam,
      lists: { renew, expired, winback, followup: old(followup), leads: old(leads) },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
