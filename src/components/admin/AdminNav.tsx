"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Package, Receipt, ShoppingBag, Users, PlusCircle, Send, ScrollText, ListTodo, Target, UsersRound } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Home", icon: Home, exact: true },
  { href: "/admin/sell", label: "Nayi sale", icon: PlusCircle },
  { href: "/admin/stock", label: "Stock", icon: Package },
  { href: "/admin/sales", label: "Sales", icon: Receipt },
  { href: "/admin/kaam", label: "Kaam", icon: ListTodo },
  { href: "/admin/send", label: "Bhejo", icon: Send },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/sprint", label: "Sprint", icon: Target, desktopOnly: true },
  { href: "/admin/group", label: "Group", icon: UsersRound, desktopOnly: true },
  { href: "/admin/logs", label: "Logs", icon: ScrollText, desktopOnly: true },
  { href: "/admin/products", label: "Products", icon: ShoppingBag, desktopOnly: true },
];

function useActive() {
  const path = usePathname();
  return (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(href + "/"));
}

/** Top links on desktop. */
export function AdminTopNav() {
  const isActive = useActive();
  return (
    <nav className="hidden items-center gap-1 text-sm md:flex">
      {ITEMS.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium transition",
            isActive(i.href, i.exact) ? "bg-foreground text-background" : "text-foreground/70 hover:bg-muted hover:text-foreground"
          )}
        >
          <i.icon className="h-4 w-4" />
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

/** App-style bottom tab bar on phones. */
export function AdminBottomNav() {
  const isActive = useActive();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="grid grid-cols-7">
        {ITEMS.filter((i) => !i.desktopOnly).map((i) => {
          const on = isActive(i.href, i.exact);
          return (
            <Link
              key={i.href}
              href={i.href}
              className={cn("flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-medium", on ? "text-brand-200" : "text-muted-foreground")}
            >
              <span className={cn("grid h-8 w-10 place-items-center rounded-full transition", on && "bg-brand-500/10")}>
                <i.icon className="h-5 w-5" />
              </span>
              {i.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
