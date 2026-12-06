import Link from "next/link";
import { AlertTriangle, MessageCircle, Package, PlusCircle, Send, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SERVICES, fmtDate, renewalMessage, serviceName, usage, waLink } from "@/lib/stock";
import { Button } from "@/components/ui/button";
import { WaLink } from "@/components/admin/WaLink";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const now = new Date();
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const month = new Date(now.getFullYear(), now.getMonth(), 1);
  const in7 = new Date(now.getTime() + 7 * 86400000);
  const ago30 = new Date(now.getTime() - 30 * 86400000);
  const paid = { status: { not: "CANCELLED" }, amountRupees: { gt: 0 } };

  const [monthAgg, todayAgg, newLeads, todayLeads, pending, renew, expiredRecent, leads, accounts, msgToday, msgWeek] = await Promise.all([
    prisma.sale.aggregate({ where: { ...paid, soldOn: { gte: month } }, _sum: { amountRupees: true }, _count: true }),
    prisma.sale.aggregate({ where: { ...paid, soldOn: { gte: day } }, _sum: { amountRupees: true }, _count: true }),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.lead.count({ where: { createdAt: { gte: day } } }),
    prisma.sale.count({ where: { status: "ACTIVE", deliveredAt: null } }),
    prisma.sale.findMany({
      where: { status: "ACTIVE", expiresOn: { gte: now, lte: in7 } },
      include: { customer: true },
      orderBy: { expiresOn: "asc" },
      take: 6,
    }),
    prisma.sale.findMany({
      where: { status: "ACTIVE", expiresOn: { gte: ago30, lt: now } },
      include: { customer: true },
      orderBy: { expiresOn: "desc" },
      take: 6,
    }),
    prisma.lead.findMany({ where: { status: "NEW" }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.stockAccount.findMany({
      where: { status: "ACTIVE" },
      include: { sales: { select: { slotType: true, status: true, expiresOn: true } } },
    }),
    prisma.messageLog.count({ where: { createdAt: { gte: day } } }),
    prisma.messageLog.count({ where: { createdAt: { gte: new Date(day.getTime() - 6 * 86400000) } } }),
  ]);

  const stock = SERVICES.map((s) => {
    const u = accounts.filter((a) => a.service === s.key).map((a) => usage(a));
    return { ...s, n: u.length, tv: u.reduce((t, x) => t + x.tvFree, 0), mob: u.reduce((t, x) => t + x.mobileFree, 0) };
  }).filter((s) => s.n > 0);

  const due = [...expiredRecent, ...renew];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="font-display text-2xl font-bold">Namaste 👋</h1>
        </div>
        <Button asChild size="lg" className="hidden md:inline-flex">
          <Link href="/admin/sell"><PlusCircle className="h-4 w-4" /> Nayi sale</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Aaj ki sale" value={`₹${todayAgg._sum.amountRupees ?? 0}`} sub={`${todayAgg._count} order`} href="/admin/sales" />
        <Stat label="Is mahine" value={`₹${monthAgg._sum.amountRupees ?? 0}`} sub={`${monthAgg._count} order`} href="/admin/sales" />
        <Stat label="Naye leads" value={String(newLeads)} sub={`aaj ${todayLeads}`} href="/admin/leads" accent={newLeads > 0} />
        <Stat label="Bheja nahi" value={String(pending)} sub="delivery baaki" href="/admin/sales?v=pending" warn={pending > 0} />
        <Stat label="Aaj message khole" value={String(msgToday)} sub={`7 din me ${msgWeek} · Logs dekho`} href="/admin/logs" className="col-span-2 lg:col-span-1" />
      </div>

      <div className="grid grid-cols-4 gap-2 md:hidden">
        <Quick href="/admin/sell" icon={<PlusCircle className="h-5 w-5" />} label="Nayi sale" />
        <Quick href="/admin/send" icon={<Send className="h-5 w-5" />} label="Bhejo" />
        <Quick href="/admin/stock" icon={<Package className="h-5 w-5" />} label="Stock" />
        <Quick href="/admin/leads" icon={<Users className="h-5 w-5" />} label="Leads" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="⏰ Renewal / expire" link="/admin/sales?v=renew7" className="lg:col-span-2">
          {due.length === 0 ? (
            <Empty>Agle 7 din me koi renewal nahi.</Empty>
          ) : (
            due.map((s) => {
              const expired = s.expiresOn < now;
              return (
                <Row key={s.id}>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{s.customer.name || `+${s.customer.phone}`}</p>
                    <p className={expired ? "text-xs text-red-600" : "text-xs text-muted-foreground"}>
                      {serviceName(s.service)} · {expired ? "expire hua" : "expire hoga"} {fmtDate(s.expiresOn)}
                    </p>
                  </div>
                  <Button asChild variant="whatsapp" size="sm" className="h-9 shrink-0">
                    <WaLink kind="renew-manual" phone={s.customer.phone} refId={s.id} href={waLink(s.customer.phone, renewalMessage({ lang: s.customer.lang, name: s.customer.name, service: s.service, expiresOn: s.expiresOn }))}>
                      <MessageCircle className="h-4 w-4" /> Msg
                    </WaLink>
                  </Button>
                </Row>
              );
            })
          )}
        </Panel>

        <Panel title="📦 Stock khaali" link="/admin/stock">
          {stock.length === 0 ? (
            <Empty>Stock khaali hai — accounts add karo.</Empty>
          ) : (
            stock.map((s) => (
              <Row key={s.key}>
                <Link href={`/admin/stock?s=${s.key}`} className="flex-1 text-sm font-medium">{s.name}</Link>
                <span className={`text-xs ${s.tv + s.mob < 3 ? "font-semibold text-red-600" : "text-muted-foreground"}`}>
                  📺 {s.tv} · 📱 {s.mob}
                </span>
                {s.tv + s.mob < 3 && <AlertTriangle className="h-4 w-4 text-red-600" />}
              </Row>
            ))
          )}
        </Panel>

        <Panel title="🆕 Naye leads" link="/admin/leads" className="lg:col-span-3">
          {leads.length === 0 ? (
            <Empty>Abhi koi naya lead nahi. Website par 10% OFF popup se numbers aayenge.</Empty>
          ) : (
            <div className="grid gap-x-6 lg:grid-cols-2">
              {leads.map((l) => (
                <Row key={l.id}>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-medium">+91 {l.phone}</p>
                    <p className="truncate text-xs text-muted-foreground">{l.interest || "—"} · {fmtDate(l.createdAt)}</p>
                  </div>
                  <Button asChild variant="outline" size="sm" className="h-9 shrink-0">
                    <Link href={`/admin/leads?t=NEW&q=${l.phone}`}>Kholo</Link>
                  </Button>
                </Row>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, href, accent, warn, className = "" }: { label: string; value: string; sub: string; href: string; accent?: boolean; warn?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      className={`${className} rounded-2xl border bg-card p-4 shadow-sm transition hover:shadow-md ${warn ? "border-amber-400/60" : accent ? "border-brand-500/40" : "border-border"}`}
    >
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
    </Link>
  );
}

function Quick({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link href={href} className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-card py-3 text-xs font-medium shadow-sm">
      <span className="text-brand-200">{icon}</span>
      {label}
    </Link>
  );
}

function Panel({ title, link, children, className = "" }: { title: string; link: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5 ${className}`}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-display text-base font-semibold">{title}</h2>
        <Link href={link} className="text-xs font-medium text-brand-200 hover:underline">Sab dekho →</Link>
      </div>
      <div>{children}</div>
    </section>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-3 border-t border-border py-2.5 first:border-t-0">{children}</div>;
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-sm text-muted-foreground">{children}</p>;
}
