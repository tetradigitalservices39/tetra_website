import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "../actions";
import { Button } from "@/components/ui/button";
import { LogoTile } from "@/components/Logo";
import { AdminBottomNav, AdminTopNav } from "@/components/admin/AdminNav";
import { PcCopyDialog } from "@/components/admin/PcCopyDialog";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-background">
      <PcCopyDialog />
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-xl">
        <div className="container flex h-14 items-center justify-between gap-3 md:h-16">
          <Link href="/admin" className="flex items-center gap-2.5">
            <LogoTile className="h-9 w-9" />
            <span className="font-display text-base font-bold">Tetra Admin</span>
          </Link>
          <AdminTopNav />
          <div className="flex items-center gap-1.5">
            <Button asChild variant="ghost" size="sm" className="hidden lg:inline-flex">
              <Link href="/" target="_blank">
                Website <ExternalLink className="h-4 w-4" />
              </Link>
            </Button>
            <Link href="/admin/products" className="rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-muted md:hidden">
              Products
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="sm" aria-label="Logout">
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Logout</span>
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="container pb-28 pt-5 md:pb-12 md:pt-8">{children}</main>
      <AdminBottomNav />
    </div>
  );
}
