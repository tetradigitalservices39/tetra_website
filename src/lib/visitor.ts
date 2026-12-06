import "server-only";
import { prisma } from "./prisma";
import { serviceName } from "./stock";
import type { VisitorInfo } from "./offer";

/**
 * Save (or refresh) a website number in Leads and tell the site who it is:
 * a brand-new visitor, a returning lead, or an existing customer (with their
 * expired / active plans so the site can show the renewal popup).
 * Only service names and dates go back to the browser — never names or logins.
 */
export async function recordVisitor(
  phone: string,
  opts: { interest?: string; source?: string; name?: string } = {}
): Promise<VisitorInfo> {
  const interest = (opts.interest ?? "").trim().slice(0, 120);
  const existing = await prisma.lead.findUnique({ where: { phone } });

  if (existing) {
    const list = existing.interest ? existing.interest.split(", ") : [];
    const merged = interest && !list.includes(interest) ? [interest, ...list].join(", ").slice(0, 300) : existing.interest;
    await prisma.lead.update({
      where: { phone },
      data: {
        interest: merged,
        visits: { increment: 1 },
        lastSeenAt: new Date(),
        ...(opts.name && !existing.name ? { name: opts.name.slice(0, 80) } : {}),
      },
    });
  } else {
    await prisma.lead.create({
      data: {
        phone,
        interest,
        name: (opts.name ?? "").slice(0, 80),
        source: opts.source ?? "offer-popup",
      },
    });
  }

  const customer = await prisma.customer.findUnique({
    where: { phone: "91" + phone },
    include: { sales: { where: { status: "ACTIVE" }, select: { service: true, expiresOn: true } } },
  });

  if (!customer) {
    return { phone, kind: existing ? "lead" : "new", eligible: true, expired: [], active: [] };
  }

  // Latest expiry per service decides whether that service is expired or running.
  const latest = new Map<string, Date>();
  for (const s of customer.sales) {
    const cur = latest.get(s.service);
    if (!cur || s.expiresOn > cur) latest.set(s.service, s.expiresOn);
  }
  const now = new Date();
  const expired: VisitorInfo["expired"] = [];
  const active: VisitorInfo["active"] = [];
  latest.forEach((d, svc) => {
    if (d < now) expired.push({ service: serviceName(svc), on: d.toISOString() });
    else active.push({ service: serviceName(svc), till: d.toISOString() });
  });
  expired.sort((a, b) => b.on.localeCompare(a.on));

  if (existing?.status === "NEW" || !existing) {
    await prisma.lead.update({ where: { phone }, data: { status: "CONVERTED" } });
  }
  return { phone, kind: "customer", eligible: false, expired, active };
}
