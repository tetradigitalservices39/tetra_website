import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { OFFERS } from "@/lib/offers";
import { LogoTile } from "./Logo";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919772880079";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card pb-20 md:pb-0">
      <div className="container grid grid-cols-2 gap-8 py-10 md:grid-cols-4 md:gap-10 md:py-12">
        <div className="col-span-2">
          <div className="flex items-center gap-2.5">
            <LogoTile className="h-9 w-9" />
            <span className="font-display text-lg font-bold">Tetra Digital Services</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Premium digital subscriptions delivered instantly. Pay securely and
            confirm your order over WhatsApp — no account required.
          </p>
          <a
            href={`https://wa.me/${WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-bold text-[#0b141a]"
          >
            <MessageCircle className="h-4 w-4" /> Chat with us
          </a>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground/90">Marketplace</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><a href="/#catalog" className="hover:text-foreground">All products</a></li>
            <li><a href="/#categories" className="hover:text-foreground">Categories</a></li>
            <li><a href="/#proof" className="hover:text-foreground">Delivery proofs</a></li>
          </ul>
          <h4 className="mt-6 text-sm font-semibold text-foreground/90">OTT offers</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {OFFERS.slice(0, 6).map((o) => (
              <li key={o.slug}><Link href={`/ott/${o.slug}`} className="hover:text-foreground">{o.title}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground/90">Support</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><a href="/#faq" className="hover:text-foreground">FAQ</a></li>
            <li><a href={`https://wa.me/${WHATSAPP}`} className="hover:text-foreground">WhatsApp</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6">
        <p className="container text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Tetra Digital Services. All subscriptions are
          provided for personal use. 
        </p>
      </div>
    </footer>
  );
}
