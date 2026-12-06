"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE,
  checkPassword,
  sessionToken,
} from "@/lib/admin-auth";

// ----------------------------- auth -----------------------------------------

export async function loginAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const from = String(formData.get("from") ?? "/admin");

  if (!checkPassword(password)) {
    redirect(`/admin/login?error=1&from=${encodeURIComponent(from)}`);
  }

  const token = await sessionToken();
  cookies().set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12, // 12h
  });

  redirect(from.startsWith("/admin") && !from.startsWith("/admin/login") ? from : "/admin");
}

export async function logoutAction() {
  cookies().delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

// --------------------------- categories --------------------------------------

const categorySchema = z.object({
  name: z.string().min(1).max(80),
  slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/, "lowercase, dashes only"),
  icon: z.string().min(1).max(40).default("Sparkles"),
  accent: z.string().min(1).max(80).default("from-brand-400 to-violetx-500"),
  order: z.coerce.number().int().min(0).default(0),
});

export async function createCategory(formData: FormData) {
  const data = categorySchema.parse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    icon: formData.get("icon") || "Sparkles",
    accent: formData.get("accent") || "from-brand-400 to-violetx-500",
    order: formData.get("order") || 0,
  });
  await prisma.category.create({ data });
  revalidatePath("/admin/products");
  revalidatePath("/");
}

export async function deleteCategory(formData: FormData) {
  const id = String(formData.get("id"));
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/");
}

// ---------------------------- products ---------------------------------------

const productSchema = z.object({
  name: z.string().min(1).max(120),
  slug: z.string().min(1).max(120).regex(/^[a-z0-9-]+$/, "lowercase, dashes only"),
  description: z.string().max(500).default(""),
  // Admin types rupees; we store paise.
  priceRupees: z.coerce.number().min(0),
  mrpRupees: z.coerce.number().min(0).optional(),
  duration: z.string().min(1).max(40).default("1 Month"),
  badge: z.string().max(40).optional(),
  categoryId: z.string().min(1),
  featured: z.coerce.boolean().default(false),
});

export async function createProduct(formData: FormData) {
  const data = productSchema.parse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || "",
    priceRupees: formData.get("priceRupees"),
    mrpRupees: formData.get("mrpRupees") || undefined,
    duration: formData.get("duration") || "1 Month",
    badge: formData.get("badge") || undefined,
    categoryId: formData.get("categoryId"),
    featured: formData.get("featured") === "on",
  });

  await prisma.product.create({
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description,
      pricePaise: Math.round(data.priceRupees * 100),
      mrpPaise: data.mrpRupees ? Math.round(data.mrpRupees * 100) : null,
      duration: data.duration,
      badge: data.badge || null,
      categoryId: data.categoryId,
      featured: data.featured,
    },
  });
  revalidatePath("/admin/products");
  revalidatePath("/");
}

export async function updateProduct(formData: FormData) {
  const id = String(formData.get("id"));
  const data = productSchema.partial().parse({
    name: formData.get("name") || undefined,
    slug: formData.get("slug") || undefined,
    description: formData.get("description") ?? undefined,
    priceRupees: formData.get("priceRupees") || undefined,
    mrpRupees: formData.get("mrpRupees") || undefined,
    duration: formData.get("duration") || undefined,
    badge: formData.get("badge") ?? undefined,
    categoryId: formData.get("categoryId") || undefined,
    featured: formData.get("featured") === "on",
  });

  await prisma.product.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.slug !== undefined ? { slug: data.slug } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.priceRupees !== undefined ? { pricePaise: Math.round(data.priceRupees * 100) } : {}),
      ...(data.mrpRupees !== undefined ? { mrpPaise: Math.round(data.mrpRupees * 100) } : {}),
      ...(data.duration !== undefined ? { duration: data.duration } : {}),
      ...(data.badge !== undefined ? { badge: data.badge || null } : {}),
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(formData.has("featuredField") ? { featured: data.featured ?? false } : {}),
      ...(formData.has("activeField") ? { active: formData.get("active") === "on" } : {}),
    },
  });
  revalidatePath("/admin/products");
  revalidatePath("/");
}

export async function deleteProduct(formData: FormData) {
  const id = String(formData.get("id"));
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/");
}

export async function toggleProductActive(formData: FormData) {
  const id = String(formData.get("id"));
  const product = await prisma.product.findUnique({ where: { id } });
  if (product) {
    await prisma.product.update({
      where: { id },
      data: { active: !product.active },
    });
  }
  revalidatePath("/admin/products");
  revalidatePath("/");
}
