import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "./actions";
import { Button } from "@/components/ui/button";
import { LogoTile } from "@/components/Logo";

export const metadata = { title: "Admin Dashboard" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <LogoTile className="h-9 w-9" />
            <span className="font-display text-base font-bold">Tetra Admin</span>
          </Link>
          <nav className="hidden items-center gap-1 text-sm sm:flex">
            <Link href="/admin/sell" className="rounded-md px-3 py-1.5 hover:bg-muted">🧾 Nayi sale</Link>
            <Link href="/admin/stock" className="rounded-md px-3 py-1.5 hover:bg-muted">📦 Stock</Link>
            <Link href="/admin/sales" className="rounded-md px-3 py-1.5 hover:bg-muted">📋 Sales</Link>
            <Link href="/admin" className="rounded-md px-3 py-1.5 hover:bg-muted">🛍️ Products</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/" target="_blank">
                View store <ExternalLink className="h-4 w-4" />
              </Link>
            </Button>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </form>
          </div>
        </div>
      </header>
      <nav className="container flex gap-1 overflow-x-auto border-b border-border py-2 text-sm sm:hidden">
        <Link href="/admin/sell" className="whitespace-nowrap rounded-md px-3 py-1.5 bg-muted">🧾 Sale</Link>
        <Link href="/admin/stock" className="whitespace-nowrap rounded-md px-3 py-1.5 bg-muted">📦 Stock</Link>
        <Link href="/admin/sales" className="whitespace-nowrap rounded-md px-3 py-1.5 bg-muted">📋 Sales</Link>
        <Link href="/admin" className="whitespace-nowrap rounded-md px-3 py-1.5 bg-muted">🛍️ Products</Link>
      </nav>
      <main className="container py-8">{children}</main>
    </div>
  );
}
