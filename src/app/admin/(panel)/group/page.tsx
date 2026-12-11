import { Copy, UserPlus } from "lucide-react";
import { DAILY_ADD, DAILY_INVITE, GROUP_MAX, getGroupAdd, inviteText, type GroupPerson } from "@/lib/group-add";
import { GROUP_LINK } from "@/lib/offer";
import { waLink } from "@/lib/stock";
import { WaLink } from "@/components/admin/WaLink";
import { CopyButton } from "@/components/admin/CopyButton";
import { toggleGroupPerson } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Group · Admin", robots: { index: false } };

const DAY = 86400000;

function Person({ p, invite }: { p: GroupPerson; invite?: boolean }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3">
      <div className="min-w-0">
        <p className="font-mono text-sm font-semibold tabular-nums">+{p.phone}</p>
        {p.name && <p className="truncate text-sm font-medium">{p.name}</p>}
        <p className="truncate text-xs text-muted-foreground">
          {p.kind === "customer" ? `${p.buys} baar liya · ₹${p.rs}` : "Lead"} · last chat {p.last}
          {p.what ? ` · ${p.what}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {invite ? (
          <WaLink
            kind="group"
            phone={p.phone}
            href={waLink(p.phone, inviteText(p, GROUP_LINK))}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#25D366] px-3 text-sm font-semibold text-[#0b141a]"
          >
            Link bhejo
          </WaLink>
        ) : (
          <CopyButton text={`+${p.phone}`} label="Number copy" />
        )}
        <form action={toggleGroupPerson}>
          <input type="hidden" name="phone" value={p.phone} />
          <button className="h-9 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted">{p.done ? "↩️ Wapas" : "✅ Ho gaya"}</button>
        </form>
      </div>
    </li>
  );
}

export default async function GroupPage() {
  const list = await getGroupAdd();
  const todayStart = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) + "T00:00:00+05:30").getTime();
  const doneToday = list.items.filter((p) => p.done && (p.doneAt ?? 0) >= todayStart);
  const addedToday = doneToday.filter((p) => p.saved).length;
  const invitedToday = doneToday.filter((p) => !p.saved).length;
  const open = list.items.filter((p) => !p.done);
  const add = open.filter((p) => p.saved).slice(0, Math.max(0, DAILY_ADD - addedToday));
  const invite = open.filter((p) => !p.saved).slice(0, Math.max(0, DAILY_INVITE - invitedToday));
  const done = list.items.filter((p) => p.done).length;
  const slots = GROUP_MAX - list.members - done;

  return (
    <div className="container max-w-3xl space-y-6 py-6">
      <div>
        <h1 className="font-display text-2xl font-bold">👥 OTT OFFERS group</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Purane customer aur 1 mahine se purane leads ko 1-1 message nahi, group me lao. Roz thode-thode, taaki number safe rahe.
          List: {list.made} ke backup se.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-3"><p className="text-xs text-muted-foreground">Group me</p><p className="text-xl font-bold">{list.members}</p><p className="text-xs text-muted-foreground">max {GROUP_MAX}</p></div>
        <div className="rounded-2xl border border-border bg-card p-3"><p className="text-xs text-muted-foreground">Aaj add</p><p className="text-xl font-bold">{addedToday}/{DAILY_ADD}</p></div>
        <div className="rounded-2xl border border-border bg-card p-3"><p className="text-xs text-muted-foreground">Aaj link bheja</p><p className="text-xl font-bold">{invitedToday}/{DAILY_INVITE}</p></div>
        <div className="rounded-2xl border border-border bg-card p-3"><p className="text-xs text-muted-foreground">Baaki list</p><p className="text-xl font-bold">{open.length}</p><p className="text-xs text-muted-foreground">jagah {Math.max(0, slots)}</p></div>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold"><UserPlus className="h-5 w-5" /> 1. Seedha add karo ({add.length})</h2>
        <p className="text-sm text-muted-foreground">
          Inka number phone me save hai. Group → Add members → number paste karke search karo → add. Agar WhatsApp bole
          &quot;add nahi ho sakta&quot;, to WhatsApp khud &quot;Invite to group&quot; ka option deta hai, wahi dabao.
        </p>
        <ul className="space-y-2">{add.map((p) => <Person key={p.phone} p={p} />)}</ul>
        {add.length === 0 && <p className="text-sm text-muted-foreground">Aaj ke {DAILY_ADD} ho gaye ✅</p>}
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold"><Copy className="h-5 w-5" /> 2. Group link bhejo ({invite.length})</h2>
        <p className="text-sm text-muted-foreground">Inka number save nahi hai, isliye seedha add nahi hoga. Ek chhota invite message jayega (aap Send dabao).</p>
        <ul className="space-y-2">{invite.map((p) => <Person key={p.phone} p={p} invite />)}</ul>
        {invite.length === 0 && <p className="text-sm text-muted-foreground">Aaj ke {DAILY_INVITE} ho gaye ✅</p>}
      </section>

      {doneToday.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Aaj ho gaye ({doneToday.length})</h2>
          <ul className="space-y-2 opacity-60">{doneToday.map((p) => <Person key={p.phone} p={p} invite={!p.saved} />)}</ul>
        </section>
      )}
      <p className="text-xs text-muted-foreground">Roz {DAILY_ADD} add + {DAILY_INVITE} link se lagbhag {Math.ceil(open.length / (DAILY_ADD + DAILY_INVITE))} din me poori list ho jayegi. {Math.round((Date.now() - (list.madeAt ?? Date.now())) / DAY) > 7 ? "List purani hai, naye backup se banwa lo." : ""}</p>
    </div>
  );
}
