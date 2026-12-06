import { loginAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock } from "lucide-react";
import { LogoTile } from "@/components/Logo";

export const metadata = { title: "Admin Login", robots: { index: false, follow: false } };

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: { error?: string; from?: string };
}) {
  const error = searchParams?.error;
  const from = searchParams?.from ?? "/admin";

  return (
    <div className="grid min-h-[100dvh] place-items-center bg-background px-4">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-7 shadow-xl sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoTile className="h-14 w-14" />
          <h1 className="mt-4 font-display text-xl font-bold">Tetra Admin</h1>
          <p className="text-sm text-muted-foreground">Stock, sales aur leads manage karo</p>
        </div>

        <form action={loginAction} className="space-y-4">
          <input type="hidden" name="from" value={from} />
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required autoFocus className="h-12 text-base" />
          </div>
          {error && <p className="text-sm text-red-600">Password galat hai, dobara try karo.</p>}
          <Button type="submit" className="h-12 w-full text-base" size="lg">
            <Lock className="h-4 w-4" /> Login
          </Button>
        </form>
      </div>
    </div>
  );
}
