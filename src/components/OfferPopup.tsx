"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BellRing, Check, Gift, Loader2, MessageCircle, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { OFFER_CODE, OFFER_PERCENT, type VisitorInfo } from "@/lib/offer";
import { useVisitor, useVisitorHydrated } from "@/store/visitor";
import { cn } from "@/lib/utils";

const DISMISS_KEY = "tetra-offer-dismissed";
const DISMISS_HOURS = 24;
const GREETED_KEY = "tetra-greeted";
const REFRESH_MS = 30 * 60_000;

const INTERESTS = ["Netflix", "Prime Video", "JioHotstar", "YouTube Premium", "Zee5", "Sony LIV", "Spotify", "Other"];

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const wa = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

/**
 * 10% OFF number capture + returning-visitor greeting.
 *  - New visitor: popup asks for WhatsApp number → saved in Leads → WELCOME10 unlocked.
 *  - Number already known: expired-plan popup first (if any), then a welcome message.
 */
export function OfferPopup() {
  const { info, checkedAt, popupOpen, view, show, close, openOffer, submit } = useVisitor();
  const hydrated = useVisitorHydrated();
  const [toast, setToast] = useState<VisitorInfo | null>(null);

  // First-visit timer, or greet a returning visitor once per browser session.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    const greet = (v: VisitorInfo) => {
      if (cancelled || sessionStorage.getItem(GREETED_KEY)) return;
      sessionStorage.setItem(GREETED_KEY, "1");
      if (v.expired.length) show("expired");
      else setToast(v);
    };

    if (info) {
      if (Date.now() - checkedAt > REFRESH_MS) {
        submit(info.phone, undefined, "return-visit").then((r) => greet("error" in r ? info : r));
      } else {
        const t = setTimeout(() => greet(info), 1200);
        return () => {
          cancelled = true;
          clearTimeout(t);
        };
      }
      return () => {
        cancelled = true;
      };
    }

    try {
      const ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
      if (Date.now() - ts < DISMISS_HOURS * 3600_000) return;
    } catch {
      /* ignore */
    }
    const t = setTimeout(() => !cancelled && openOffer(), 2500);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const dismiss = () => {
    if (view === "form") {
      try {
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
    }
    close();
  };

  const shop = () => {
    close();
    setTimeout(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }), 150);
  };

  return (
    <>
      <AnimatePresence>
        {popupOpen && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]" onClick={dismiss} aria-hidden="true" />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={view === "expired" ? "Plan expired" : view === "welcome" ? "Welcome back" : "Get 10% off"}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] bg-card pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:max-w-md sm:rounded-3xl sm:pb-0"
            >
              <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-muted sm:hidden" />
              <button
                onClick={dismiss}
                aria-label="Close"
                className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-muted text-muted-foreground transition hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
              {view === "form" && <FormView onDone={(v) => show(v.kind === "customer" ? (v.expired.length ? "expired" : "welcome") : "unlocked")} onLater={dismiss} />}
              {view === "unlocked" && info && <UnlockedView info={info} onShop={shop} />}
              {view === "expired" && info && <ExpiredView info={info} onContinue={() => show("welcome")} />}
              {view === "welcome" && info && <WelcomeView info={info} onShop={shop} />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && !popupOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-x-3 bottom-24 z-50 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-80"
            role="status"
          >
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-xl">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-500/10 text-xl">👋</span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">Welcome back!</p>
                <p className="text-muted-foreground">
                  {toast.eligible
                    ? `Your ${OFFER_PERCENT}% OFF (${OFFER_CODE}) is still active.`
                    : toast.active[0]
                      ? `${toast.active[0].service} is active till ${fmt(toast.active[0].till)}.`
                      : "Great to see you again."}
                </p>
              </div>
              <button onClick={() => setToast(null)} aria-label="Close" className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function FormView({ onDone, onLater }: { onDone: (v: VisitorInfo) => void; onLater: () => void }) {
  const submit = useVisitor((s) => s.submit);
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setBusy(true);
    setError(null);
    const r = await submit(phone, interest ?? undefined);
    setBusy(false);
    if ("error" in r) setError(r.error);
    else onDone(r);
  };

  return (
    <form onSubmit={onSubmit} className="px-5 pb-5 pt-4 sm:p-7">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-violetx-600 text-white shadow-lg">
          <Gift className="h-6 w-6" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">First order offer</p>
          <h2 className="font-display text-2xl font-bold leading-tight">Get {OFFER_PERCENT}% OFF</h2>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Enter your WhatsApp number and the discount is applied to your order automatically.
      </p>

      <p className="mt-5 text-sm font-medium">What are you looking for?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {INTERESTS.map((x) => (
          <button
            type="button"
            key={x}
            onClick={() => setInterest(interest === x ? null : x)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm transition",
              interest === x
                ? "border-brand-500 bg-brand-500/10 font-medium text-brand-200"
                : "border-border bg-background text-foreground/80 hover:border-foreground/30"
            )}
          >
            {interest === x && <Check className="-ml-0.5 mr-1 inline h-3.5 w-3.5" />}
            {x}
          </button>
        ))}
      </div>

      <label htmlFor="offer-phone" className="mt-5 block text-sm font-medium">
        WhatsApp number
      </label>
      <div className="mt-1.5 flex h-12 items-center rounded-xl border border-border bg-background focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
        <span className="whitespace-nowrap border-r border-border px-3 text-sm font-medium text-muted-foreground">🇮🇳 +91</span>
        <input
          id="offer-phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(-10))}
          placeholder="98765 43210"
          className="h-full w-full bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground"
        />
      </div>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}

      <Button type="submit" size="lg" className="mt-4 h-12 w-full text-base" disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Unlock {OFFER_PERCENT}% OFF
      </Button>
      <p className="mt-2 text-center text-xs text-muted-foreground">No spam. Only order updates &amp; offers on WhatsApp.</p>
      <button type="button" onClick={onLater} className="mt-3 w-full text-center text-sm text-muted-foreground underline-offset-4 hover:underline">
        Maybe later
      </button>
    </form>
  );
}

function UnlockedView({ info, onShop }: { info: VisitorInfo; onShop: () => void }) {
  return (
    <div className="px-5 pb-5 pt-6 text-center sm:p-8">
      <motion.span
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500/15 text-3xl"
      >
        🎉
      </motion.span>
      <h2 className="mt-4 font-display text-2xl font-bold">
        {info.kind === "lead" ? "Welcome back!" : `${OFFER_PERCENT}% OFF unlocked!`}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {info.kind === "lead" ? "Your first-order discount is still active." : "It's applied automatically when you check out."}
      </p>
      <div className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-xl border-2 border-dashed border-brand-500/50 bg-brand-500/5 px-5 py-2.5">
        <span className="text-xs text-muted-foreground">Code</span>
        <span className="font-mono text-lg font-bold tracking-widest text-brand-200">{OFFER_CODE}</span>
      </div>
      <Button size="lg" className="mt-6 h-12 w-full text-base" onClick={onShop}>
        Shop now <ArrowRight className="h-4 w-4" />
      </Button>
      <Button asChild variant="outline" size="lg" className="mt-2 h-12 w-full">
        <a href={wa(`Hi! I got the ${OFFER_CODE} offer on your website. My number: ${info.phone}`)} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
        </a>
      </Button>
    </div>
  );
}

function ExpiredView({ info, onContinue }: { info: VisitorInfo; onContinue: () => void }) {
  const names = info.expired.map((e) => e.service).join(", ");
  return (
    <div className="px-5 pb-5 pt-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-500/15 text-amber-600">
          <BellRing className="h-6 w-6" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">Reminder</p>
          <h2 className="font-display text-xl font-bold leading-tight">Your plan has expired</h2>
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {info.expired.map((e) => (
          <li key={e.service} className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm">
            <span className="font-semibold">{e.service}</span>
            <span className="text-muted-foreground">expired {fmt(e.on)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">Renew now and keep watching without a break.</p>
      <Button asChild variant="whatsapp" size="lg" className="mt-5 h-12 w-full text-base">
        <a href={wa(`Hi! I want to renew my ${names}. My number: ${info.phone}`)} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="h-5 w-5" /> Renew on WhatsApp
        </a>
      </Button>
      <button onClick={onContinue} className="mt-3 w-full text-center text-sm text-muted-foreground underline-offset-4 hover:underline">
        Continue to website
      </button>
    </div>
  );
}

function WelcomeView({ info, onShop }: { info: VisitorInfo; onShop: () => void }) {
  return (
    <div className="px-5 pb-5 pt-6 text-center sm:p-8">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-500/10 text-3xl">👋</span>
      <h2 className="mt-4 font-display text-2xl font-bold">Welcome back!</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {info.active.length ? "Great to see you again. Your active plans:" : "Great to see you again. Pick your next plan below."}
      </p>
      {info.active.length > 0 && (
        <ul className="mt-4 space-y-2 text-left">
          {info.active.map((a) => (
            <li key={a.service} className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-sm">
              <span className="font-semibold">{a.service}</span>
              <span className="text-emerald-700 dark:text-emerald-300">active till {fmt(a.till)}</span>
            </li>
          ))}
        </ul>
      )}
      <Button size="lg" className="mt-6 h-12 w-full text-base" onClick={onShop}>
        Browse plans <ArrowRight className="h-4 w-4" />
      </Button>
      <Button asChild variant="outline" size="lg" className="mt-2 h-12 w-full">
        <a href={wa(`Hi! My number: ${info.phone}`)} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
        </a>
      </Button>
    </div>
  );
}
