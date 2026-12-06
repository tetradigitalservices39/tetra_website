/**
 * Import leads, customers and past sales (exported by the offline analysis,
 * tetra_system/engine/export_portal.py) into the portal database.
 * Safe to run again: existing leads/customers/sales are not duplicated.
 *
 *   npx tsx scripts/import-portal.ts /path/to/portal_import.json
 */
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

type LeadIn = { phone: string; name: string; interest: string; tag: string; score: number; source: string; note: string };
type CustomerIn = { phone: string; name: string; lang: string };
type SaleIn = { phone: string; service: string; plan: string; months: number; slotType: string; amountRupees: number; soldOn: string };

const prisma = new PrismaClient();

function addMonths(d: Date, m: number) {
  const r = new Date(d);
  const day = r.getDate();
  r.setDate(1);
  r.setMonth(r.getMonth() + m);
  r.setDate(Math.min(day, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
  return r;
}

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("JSON file ka path do");
  const data = JSON.parse(readFileSync(file, "utf8")) as { leads: LeadIn[]; customers: CustomerIn[]; sales: SaleIn[] };

  // Customers
  const c = await prisma.customer.createMany({
    // The analysis "name" is a phone-contact code (e.g. "TD0155 Pri Apr26 ACT-H"), not a real name:
    // keep it in the note so messages don't greet people with a code.
    data: data.customers.map((x) => ({ phone: x.phone, name: "", note: x.name ? `Contact: ${x.name}` : "", lang: x.lang === "E" ? "E" : "H" })),
    skipDuplicates: true,
  });
  const custId = new Map(
    (await prisma.customer.findMany({ where: { phone: { in: data.customers.map((x) => x.phone) } }, select: { id: true, phone: true } })).map(
      (x) => [x.phone, x.id]
    )
  );

  // Sales (one per service). Old sales count as delivered.
  const existing = new Set(
    (await prisma.sale.findMany({ select: { customerId: true, service: true, soldOn: true, plan: true } })).map(
      (s) => `${s.customerId}|${s.service}|${s.soldOn.toISOString().slice(0, 10)}|${s.plan}`
    )
  );
  const sales = [];
  for (const s of data.sales) {
    const customerId = custId.get(s.phone);
    if (!customerId) continue;
    const soldOn = new Date(s.soldOn);
    const key = `${customerId}|${s.service}|${soldOn.toISOString().slice(0, 10)}|${s.plan}`;
    if (existing.has(key)) continue;
    existing.add(key);
    sales.push({
      customerId,
      service: s.service,
      plan: s.plan,
      months: s.months,
      slotType: s.slotType,
      amountRupees: s.amountRupees,
      soldOn,
      expiresOn: addMonths(soldOn, s.months),
      status: "ACTIVE",
      deliveredAt: soldOn,
    });
  }
  for (let i = 0; i < sales.length; i += 500) await prisma.sale.createMany({ data: sales.slice(i, i + 500) });

  // Leads (never customers)
  const leads = data.leads.filter((l) => !custId.has("91" + l.phone));
  let added = 0;
  for (let i = 0; i < leads.length; i += 1000) {
    const r = await prisma.lead.createMany({
      data: leads.slice(i, i + 1000).map((l) => ({
        phone: l.phone,
        name: "",
        interest: l.interest,
        tag: l.tag,
        score: l.score,
        source: l.source,
        note: [l.name && `Contact: ${l.name}`, l.note].filter(Boolean).join("; ").slice(0, 300),
      })),
      skipDuplicates: true,
    });
    added += r.count;
  }
  // Website leads that turn out to be customers
  const conv = await prisma.lead.updateMany({
    where: { phone: { in: data.customers.filter((x) => x.phone.startsWith("91")).map((x) => x.phone.slice(2)) }, status: "NEW" },
    data: { status: "CONVERTED" },
  });

  console.log(`customers +${c.count}, sales +${sales.length}, leads +${added}, leads marked customer ${conv.count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
