import { prisma } from "@/lib/prisma";
import { formatPaise } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  toggleProductActive,
  updateProduct,
} from "../../actions";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { products: true } } } }),
    prisma.product.findMany({ orderBy: [{ category: { order: "asc" } }, { name: "asc" }], include: { category: { select: { name: true } } } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">🛍️ Products</h1>
        <p className="text-sm text-muted-foreground">Website par dikhne wale plans aur price. Badlav turant website par aa jata hai.</p>
      </div>

      {categories.length === 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>
            Database me abhi products nahi hain, isliye website sample list dikha rahi hai. Pehle ek baar{" "}
            <code className="rounded bg-muted px-1">npm run db:seed</code> chalao, phir yahan se price badlo.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <h2 className="font-display text-base font-semibold">Products ({products.length})</h2>
          {products.map((p) => (
            <div key={p.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold">{p.name}</span>
                    {p.featured && <Badge variant="accent">Featured</Badge>}
                    {!p.active && <Badge variant="outline">Hidden</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {p.category.name} · {p.duration} ·{" "}
                    <b className="text-foreground">{formatPaise(p.pricePaise, { compact: true })}</b>
                    {p.mrpPaise ? <span className="line-through"> {formatPaise(p.mrpPaise, { compact: true })}</span> : null}
                  </p>
                </div>
                <form action={toggleProductActive}>
                  <input type="hidden" name="id" value={p.id} />
                  <Button type="submit" variant="outline" size="sm">{p.active ? "Hide" : "Show"}</Button>
                </form>
              </div>
              <details className="mt-2">
                <summary className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-brand-200">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </summary>
                <form action={updateProduct} className="mt-3 space-y-3">
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="featuredField" value="1" />
                  <Field name="name" label="Naam" defaultValue={p.name} />
                  <div className="grid grid-cols-3 gap-2">
                    <Field name="priceRupees" label="Price ₹" type="number" defaultValue={String(p.pricePaise / 100)} />
                    <Field name="mrpRupees" label="MRP ₹" type="number" defaultValue={p.mrpPaise ? String(p.mrpPaise / 100) : ""} />
                    <Field name="duration" label="Duration" defaultValue={p.duration} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field name="badge" label="Badge" defaultValue={p.badge ?? ""} />
                    <div className="space-y-1.5">
                      <Label>Category</Label>
                      <select name="categoryId" defaultValue={p.categoryId} className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm">
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Description</Label>
                    <Textarea name="description" defaultValue={p.description} className="min-h-[60px]" />
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="featured" defaultChecked={p.featured} className="h-4 w-4" /> Homepage par upar dikhao
                  </label>
                  <div className="flex items-center justify-between gap-2">
                    <Button type="submit">Save</Button>
                  </div>
                </form>
                <form action={deleteProduct} className="mt-2 text-right">
                  <input type="hidden" name="id" value={p.id} />
                  <button className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline">
                    <Trash2 className="h-3.5 w-3.5" /> Product delete karo
                  </button>
                </form>
              </details>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-semibold"><Plus className="h-4 w-4" /> Naya product</h2>
            <form action={createProduct} className="space-y-3">
              <Field name="name" label="Naam" placeholder="Prime Video 1 Year" required />
              <Field name="slug" label="Slug (link)" placeholder="prime-video-1-year" required />
              <div className="grid grid-cols-2 gap-2">
                <Field name="priceRupees" label="Price ₹" type="number" required />
                <Field name="mrpRupees" label="MRP ₹" type="number" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field name="duration" label="Duration" placeholder="1 Year" />
                <Field name="badge" label="Badge" placeholder="Bestseller" />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <select name="categoryId" required className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm">
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea name="description" className="min-h-[60px]" />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="featured" className="h-4 w-4" /> Homepage par upar dikhao
              </label>
              <Button type="submit" className="w-full" disabled={categories.length === 0}>Product add karo</Button>
            </form>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="mb-3 font-display text-base font-semibold">Categories ({categories.length})</h2>
            <div className="space-y-2">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c._count.products} products</p>
                  </div>
                  <form action={deleteCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <Button type="submit" variant="ghost" size="icon" aria-label="Delete category" disabled={c._count.products > 0}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </form>
                </div>
              ))}
            </div>
            <form action={createCategory} className="mt-4 space-y-3 border-t border-border pt-4">
              <Field name="name" label="Nayi category" placeholder="Music" required />
              <Field name="slug" label="Slug" placeholder="music" required />
              <Button type="submit" variant="outline" className="w-full">Category add karo</Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  name,
  label,
  placeholder,
  type = "text",
  required,
  defaultValue,
}: {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input name={name} type={type} placeholder={placeholder} required={required} defaultValue={defaultValue} />
    </div>
  );
}
