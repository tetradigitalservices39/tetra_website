"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { encryptSecret } from "@/lib/stock-crypto";
import { SERVICES, SLOT_TYPES, addMonths, normalizePhone, pickAccount, serviceName } from "@/lib/stock";

const serviceEnum = z.enum(SERVICES.map((s) => s.key) as [string, ...string[]]);
const optDate = z
  .string()
  .optional()
  .transform((v) => (v ? new Date(v) : null));

// ------------------------------- stock --------------------------------------

export async function addAccount(fd: FormData) {
  const d = z
    .object({
      service: serviceEnum,
      loginId: z.string().trim().min(1).max(200),
      password: z.string().max(200).default(""),
      note: z.string().max(300).default(""),
      tvSlots: z.coerce.number().int().min(0).max(20),
      mobileSlots: z.coerce.number().int().min(0).max(20),
      validTill: optDate,
      supplier: z.string().max(100).default(""),
      costRupees: z.coerce.number().int().min(0).optional(),
    })
    .parse(Object.fromEntries(fd));
  await prisma.stockAccount.create({
    data: {
      service: d.service,
      loginId: d.loginId,
      passwordEnc: encryptSecret(d.password),
      note: d.note,
      tvSlots: d.tvSlots,
      mobileSlots: d.mobileSlots,
      validTill: d.validTill,
      supplier: d.supplier,
      costRupees: d.costRupees ?? null,
      boughtOn: new Date(),
    },
  });
  revalidatePath("/admin/stock");
  redirect(`/admin/stock?s=${d.service}&msg=${encodeURIComponent("1 account add ho gaya")}`);
}

function statusFromNote(note: string) {
  const n = note.toLowerCase();
  if (/locked|lock|band|not working/.test(n)) return "LOCKED";
  if (/personal sold|personal/.test(n)) return "PERSONAL_SOLD";
  return "ACTIVE";
}

/**
 * Bulk paste straight from the Google Sheet. One account per line, columns separated by TAB
 * (as copied from Sheets): ID | Password | Note | TV used | Mobile used
 */
export async function bulkImport(fd: FormData) {
  const d = z
    .object({
      service: serviceEnum,
      rows: z.string().min(1),
      tvSlots: z.coerce.number().int().min(0).max(20),
      mobileSlots: z.coerce.number().int().min(0).max(20),
      validTill: optDate,
      supplier: z.string().max(100).default(""),
    })
    .parse(Object.fromEntries(fd));
  const existing = new Set(
    (await prisma.stockAccount.findMany({ where: { service: d.service }, select: { loginId: true } })).map((a) =>
      a.loginId.toLowerCase()
    )
  );
  let added = 0,
    skipped = 0;
  for (const line of d.rows.split(/\r?\n/)) {
    const cols = line.split("\t").map((c) => c.trim());
    const [loginId, password = "", note = "", tv = "", mob = ""] = cols;
    if (!loginId || /^id$/i.test(loginId)) continue;
    if (existing.has(loginId.toLowerCase())) {
      skipped++;
      continue;
    }
    await prisma.stockAccount.create({
      data: {
        service: d.service,
        loginId,
        passwordEnc: encryptSecret(password),
        note,
        status: statusFromNote(note),
        tvSlots: d.tvSlots,
        mobileSlots: d.mobileSlots,
        legacyTvUsed: parseInt(tv) || 0,
        legacyMobileUsed: parseInt(mob) || 0,
        validTill: d.validTill,
        supplier: d.supplier,
      },
    });
    existing.add(loginId.toLowerCase());
    added++;
  }
  revalidatePath("/admin/stock");
  redirect(`/admin/stock?s=${d.service}&msg=${encodeURIComponent(`${added} accounts add hue, ${skipped} pehle se the (skip)`)}`);
}

export async function setAccountStatus(fd: FormData) {
  const id = String(fd.get("id"));
  const status = z.enum(["ACTIVE", "LOCKED", "PERSONAL_SOLD", "DISABLED"]).parse(fd.get("status"));
  const a = await prisma.stockAccount.update({ where: { id }, data: { status } });
  revalidatePath("/admin/stock");
  redirect(`/admin/stock?s=${a.service}`);
}

export async function updateSlots(fd: FormData) {
  const d = z
    .object({
      id: z.string(),
      tvSlots: z.coerce.number().int().min(0).max(20),
      mobileSlots: z.coerce.number().int().min(0).max(20),
      legacyTvUsed: z.coerce.number().int().min(0).max(20),
      legacyMobileUsed: z.coerce.number().int().min(0).max(20),
    })
    .parse(Object.fromEntries(fd));
  const { id, ...data } = d;
  const a = await prisma.stockAccount.update({ where: { id }, data });
  revalidatePath("/admin/stock");
  redirect(`/admin/stock?s=${a.service}`);
}

// ------------------------------- sales --------------------------------------

export async function createSale(fd: FormData) {
  const d = z
    .object({
      phone: z.string().min(6).max(20),
      name: z.string().max(60).default(""),
      lang: z.enum(["H", "E"]).default("H"),
      service: serviceEnum,
      plan: z.string().min(1).max(80),
      months: z.coerce.number().int().min(1).max(36),
      slotType: z.enum(SLOT_TYPES),
      amountRupees: z.coerce.number().int().min(0).max(100000),
      soldOn: optDate,
    })
    .parse(Object.fromEntries(fd));
  const phone = normalizePhone(d.phone);
  const soldOn = d.soldOn ?? new Date();
  const expiresOn = addMonths(soldOn, d.months);
  const account = await pickAccount(d.service, d.slotType, expiresOn);
  if (!account) {
    redirect(
      `/admin/sell?err=${encodeURIComponent(
        `Stock khatam: ${serviceName(d.service)} me ${d.slotType} slot wala koi account nahi bacha (jo ${expiresOn.toLocaleDateString("en-IN")} tak chale). Pehle stock add karo.`
      )}`
    );
  }
  const customer = await prisma.customer.upsert({
    where: { phone },
    create: { phone, name: d.name, lang: d.lang },
    update: { ...(d.name ? { name: d.name } : {}), lang: d.lang },
  });
  const sale = await prisma.sale.create({
    data: {
      customerId: customer.id,
      accountId: account.id,
      service: d.service,
      plan: d.plan,
      months: d.months,
      slotType: d.slotType,
      amountRupees: d.amountRupees,
      soldOn,
      expiresOn,
    },
  });
  // A website lead with this number has now bought.
  await prisma.lead.updateMany({ where: { phone: phone.slice(-10) }, data: { status: "CONVERTED" } });
  revalidatePath("/admin");
  revalidatePath("/admin/stock");
  revalidatePath("/admin/sales");
  revalidatePath("/admin/leads");
  redirect(`/admin/sales/${sale.id}`);
}

export async function markDelivered(fd: FormData) {
  const id = String(fd.get("id"));
  await prisma.sale.update({ where: { id }, data: { deliveredAt: new Date() } });
  revalidatePath(`/admin/sales/${id}`);
  revalidatePath("/admin/sales");
  redirect(`/admin/sales/${id}`);
}

/** Account stopped working: free its slot, give the customer another account, same expiry. */
export async function replaceSale(fd: FormData) {
  const id = String(fd.get("id"));
  const lockOld = fd.get("lockOld") === "on";
  const old = await prisma.sale.findUniqueOrThrow({ where: { id } });
  const account = await pickAccount(old.service, old.slotType as (typeof SLOT_TYPES)[number], old.expiresOn);
  if (!account || account.id === old.accountId) {
    redirect(`/admin/sales/${id}?err=${encodeURIComponent("Replacement ke liye koi free account nahi mila – pehle stock add karo.")}`);
  }
  if (lockOld && old.accountId) {
    await prisma.stockAccount.update({ where: { id: old.accountId }, data: { status: "LOCKED" } });
  }
  await prisma.sale.update({ where: { id }, data: { status: "REPLACED" } });
  const fresh = await prisma.sale.create({
    data: {
      customerId: old.customerId,
      accountId: account.id,
      service: old.service,
      plan: old.plan,
      months: old.months,
      slotType: old.slotType,
      amountRupees: 0,
      soldOn: old.soldOn,
      expiresOn: old.expiresOn,
    },
  });
  revalidatePath("/admin/stock");
  revalidatePath("/admin/sales");
  redirect(`/admin/sales/${fresh.id}`);
}
