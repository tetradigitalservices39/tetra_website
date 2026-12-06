import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/** CSV of all website leads (protected by the /admin middleware). */
export async function GET() {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  const head = ["phone", "name", "interest", "source", "status", "visits", "first_seen", "last_seen", "note"];
  const rows = leads.map((l) =>
    [`+91${l.phone}`, l.name, l.interest, l.source, l.status, l.visits, l.createdAt.toISOString(), l.lastSeenAt.toISOString(), l.note]
      .map(esc)
      .join(",")
  );
  return new Response([head.join(","), ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tetra-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
