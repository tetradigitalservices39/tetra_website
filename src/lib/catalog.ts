// ----------------------------------------------------------------------------
// Seed catalog — realistic digital-subscription marketplace data (INR).
// Used as (a) the Prisma seed source and (b) a zero-config fallback so the
// storefront renders even before a database is connected.
//
// NOTE: prices are illustrative sample data for Tetra Digital Services.
// They are NOT scraped competitor figures.
// ----------------------------------------------------------------------------

import type { Category, Product, DeliveryProof } from "./types";

export const categories: Category[] = [
  { id: "cat-ott", name: "OTT & Streaming", slug: "ott-streaming", icon: "Tv", accent: "from-rose-400 to-violetx-500", order: 1 },
  { id: "cat-music", name: "Music", slug: "music", icon: "Music", accent: "from-emerald-400 to-brand-500", order: 2 },
  { id: "cat-ai", name: "AI Tools", slug: "ai-tools", icon: "Sparkles", accent: "from-brand-400 to-violetx-500", order: 3 },
  { id: "cat-design", name: "Design & Creative", slug: "design-creative", icon: "PenTool", accent: "from-fuchsia-400 to-rose-500", order: 4 },
  { id: "cat-productivity", name: "Productivity", slug: "productivity", icon: "Rocket", accent: "from-amber-400 to-orange-500", order: 5 },
  { id: "cat-gaming", name: "Gaming", slug: "gaming", icon: "Gamepad2", accent: "from-lime-400 to-emerald-500", order: 6 },
  { id: "cat-vpn", name: "VPN & Security", slug: "vpn-security", icon: "ShieldCheck", accent: "from-sky-400 to-indigo-500", order: 7 },
  { id: "cat-learning", name: "Learning", slug: "learning", icon: "GraduationCap", accent: "from-cyan-400 to-blue-500", order: 8 },
];

type SeedProduct = Omit<Product, "id" | "currency" | "active" | "stock"> & {
  id: string;
};

export const products: SeedProduct[] = [
  // --- OTT & Streaming ---
  { id: "p-netflix-4k", name: "Netflix Premium 4K", slug: "netflix-premium-4k", categoryId: "cat-ott", categorySlug: "ott-streaming", description: "Ultra HD 4K, 4 screens. Private profile delivered instantly.", pricePaise: 19900, mrpPaise: 64900, duration: "1 Month", imageUrl: "", badge: "Bestseller", featured: true },
  { id: "p-prime", name: "Amazon Prime Video", slug: "amazon-prime-video", categoryId: "cat-ott", categorySlug: "ott-streaming", description: "Full HD streaming + Prime perks for a year.", pricePaise: 29900, mrpPaise: 149900, duration: "1 Year", imageUrl: "", badge: null, featured: false },
  { id: "p-jiohotstar", name: "JioHotstar Super", slug: "jiohotstar-super", categoryId: "cat-ott", categorySlug: "ott-streaming", description: "Sports, movies & series in Full HD on 2 devices.", pricePaise: 50000, mrpPaise: 89900, duration: "1 Year", imageUrl: "", badge: null, featured: true },
  { id: "p-zee5", name: "ZEE5 Premium", slug: "zee5-premium", categoryId: "cat-ott", categorySlug: "ott-streaming", description: "Movies, originals & live TV in Full HD. Ad-free.", pricePaise: 29900, mrpPaise: 69900, duration: "1 Year", imageUrl: "", badge: null, featured: true },

  // --- Music ---
  { id: "p-spotify", name: "Spotify Premium", slug: "spotify-premium", categoryId: "cat-music", categorySlug: "music", description: "Ad-free, offline, high-quality audio. Individual plan.", pricePaise: 14900, mrpPaise: 71900, duration: "3 Months", imageUrl: "", badge: "Popular", featured: true },
  { id: "p-yt-music", name: "YouTube Premium", slug: "youtube-premium", categoryId: "cat-music", categorySlug: "music", description: "Ad-free YouTube + YouTube Music, background play.", pricePaise: 12900, mrpPaise: 47900, duration: "3 Months", imageUrl: "", badge: null, featured: false },
  { id: "p-apple-music", name: "Apple Music", slug: "apple-music", categoryId: "cat-music", categorySlug: "music", description: "Lossless audio & spatial sound across devices.", pricePaise: 9900, mrpPaise: 29900, duration: "1 Month", imageUrl: "", badge: null, featured: false },

  // --- AI Tools ---
  { id: "p-chatgpt", name: "ChatGPT Plus", slug: "chatgpt-plus", categoryId: "cat-ai", categorySlug: "ai-tools", description: "Priority access to the latest models & higher limits.", pricePaise: 99900, mrpPaise: 169900, duration: "1 Month", imageUrl: "", badge: "Hot", featured: true },
  { id: "p-claude", name: "Claude Pro", slug: "claude-pro", categoryId: "cat-ai", categorySlug: "ai-tools", description: "5x usage, priority access, and longer context.", pricePaise: 99900, mrpPaise: 169900, duration: "1 Month", imageUrl: "", badge: null, featured: true },
  { id: "p-perplexity", name: "Perplexity Pro", slug: "perplexity-pro", categoryId: "cat-ai", categorySlug: "ai-tools", description: "Unlimited Pro searches & file analysis for a year.", pricePaise: 119900, mrpPaise: 1660000, duration: "1 Year", imageUrl: "", badge: "Best Value", featured: false },

  // --- Design & Creative ---
  { id: "p-canva", name: "Canva Pro", slug: "canva-pro", categoryId: "cat-design", categorySlug: "design-creative", description: "Premium templates, brand kit, background remover.", pricePaise: 24900, mrpPaise: 399900, duration: "1 Year", imageUrl: "", badge: "Best Value", featured: true },
  { id: "p-adobe-cc", name: "Adobe Creative Cloud", slug: "adobe-creative-cloud", categoryId: "cat-design", categorySlug: "design-creative", description: "All 20+ apps including Photoshop, Illustrator, Premiere.", pricePaise: 149900, mrpPaise: 499900, duration: "1 Year", imageUrl: "", badge: null, featured: false },
  { id: "p-figma", name: "Figma Professional", slug: "figma-professional", categoryId: "cat-design", categorySlug: "design-creative", description: "Unlimited files, version history, dev mode.", pricePaise: 89900, mrpPaise: 120000, duration: "1 Year", imageUrl: "", badge: null, featured: false },

  // --- Productivity ---
  { id: "p-ms365", name: "Microsoft 365 Family", slug: "microsoft-365-family", categoryId: "cat-productivity", categorySlug: "productivity", description: "Office apps + 1TB OneDrive, up to 6 users.", pricePaise: 79900, mrpPaise: 619900, duration: "1 Year", imageUrl: "", badge: "Family", featured: true },
  { id: "p-notion", name: "Notion Plus", slug: "notion-plus", categoryId: "cat-productivity", categorySlug: "productivity", description: "Unlimited blocks, file uploads & 90-day history.", pricePaise: 49900, mrpPaise: 99900, duration: "1 Year", imageUrl: "", badge: null, featured: false },
  { id: "p-grammarly", name: "Grammarly Premium", slug: "grammarly-premium", categoryId: "cat-productivity", categorySlug: "productivity", description: "Advanced tone, clarity & full-sentence rewrites.", pricePaise: 59900, mrpPaise: 1200000, duration: "1 Year", imageUrl: "", badge: null, featured: false },

  // --- Gaming ---
  { id: "p-gamepass", name: "Xbox Game Pass Ultimate", slug: "xbox-game-pass-ultimate", categoryId: "cat-gaming", categorySlug: "gaming", description: "100+ games, cloud gaming & EA Play.", pricePaise: 39900, mrpPaise: 99900, duration: "3 Months", imageUrl: "", badge: "Popular", featured: false },
  { id: "p-discord", name: "Discord Nitro", slug: "discord-nitro", categoryId: "cat-gaming", categorySlug: "gaming", description: "HD streaming, bigger uploads, custom emoji.", pricePaise: 29900, mrpPaise: 89900, duration: "1 Year", imageUrl: "", badge: null, featured: false },

  // --- VPN & Security ---
  { id: "p-nordvpn", name: "NordVPN Plus", slug: "nordvpn-plus", categoryId: "cat-vpn", categorySlug: "vpn-security", description: "Secure 10 devices + threat protection & password manager.", pricePaise: 89900, mrpPaise: 1499900, duration: "2 Years", imageUrl: "", badge: "Best Value", featured: true },
  { id: "p-expressvpn", name: "ExpressVPN", slug: "expressvpn", categoryId: "cat-vpn", categorySlug: "vpn-security", description: "Lightning-fast servers in 105 countries.", pricePaise: 99900, mrpPaise: 999900, duration: "1 Year", imageUrl: "", badge: null, featured: false },

  // --- Learning ---
  { id: "p-coursera", name: "Coursera Plus", slug: "coursera-plus", categoryId: "cat-learning", categorySlug: "learning", description: "7,000+ courses & certificates from top universities.", pricePaise: 199900, mrpPaise: 3999900, duration: "1 Year", imageUrl: "", badge: "Certificates", featured: false },
  { id: "p-linkedin", name: "LinkedIn Learning", slug: "linkedin-learning", categoryId: "cat-learning", categorySlug: "learning", description: "Expert-led courses + LinkedIn Premium Career.", pricePaise: 149900, mrpPaise: 2000000, duration: "1 Year", imageUrl: "", badge: null, featured: false },

  // --- OTT & Streaming (additional) ---
  { id: "p-sonyliv", name: "SonyLIV Premium", slug: "sonyliv-premium", categoryId: "cat-ott", categorySlug: "ott-streaming", description: "Live sports, originals & Hollywood titles in Full HD.", pricePaise: 29900, mrpPaise: 69900, duration: "1 Year", imageUrl: "", badge: null, featured: false },
  { id: "p-crunchyroll", name: "Crunchyroll Premium", slug: "crunchyroll-premium", categoryId: "cat-ott", categorySlug: "ott-streaming", description: "Ad-free anime streaming with simulcasts from Japan.", pricePaise: 9900, mrpPaise: 29900, duration: "3 Months", imageUrl: "", badge: null, featured: false },

  // --- Music (additional) ---
  { id: "p-jiosaavn", name: "JioSaavn Pro", slug: "jiosaavn-pro", categoryId: "cat-music", categorySlug: "music", description: "Ad-free Bollywood, Indie & international music. Offline mode.", pricePaise: 9900, mrpPaise: 39900, duration: "1 Year", imageUrl: "", badge: null, featured: false },

  // --- AI Tools (additional) ---
  { id: "p-midjourney", name: "Midjourney Standard", slug: "midjourney-standard", categoryId: "cat-ai", categorySlug: "ai-tools", description: "15 hr fast GPU time for stunning AI image generation.", pricePaise: 199900, mrpPaise: 249900, duration: "1 Month", imageUrl: "", badge: null, featured: false },
  { id: "p-copilot", name: "GitHub Copilot", slug: "github-copilot", categoryId: "cat-ai", categorySlug: "ai-tools", description: "AI pair-programmer for VS Code, JetBrains & Neovim.", pricePaise: 79900, mrpPaise: 159900, duration: "1 Year", imageUrl: "", badge: null, featured: false },

  // --- Productivity (additional) ---
  { id: "p-zoom", name: "Zoom Workplace", slug: "zoom-workplace", categoryId: "cat-productivity", categorySlug: "productivity", description: "300-participant meetings, cloud recording & AI companion.", pricePaise: 89900, mrpPaise: 149900, duration: "1 Year", imageUrl: "", badge: null, featured: false },
  { id: "p-slack", name: "Slack Pro", slug: "slack-pro", categoryId: "cat-productivity", categorySlug: "productivity", description: "Unlimited message history, app integrations & huddles.", pricePaise: 49900, mrpPaise: 99900, duration: "1 Year", imageUrl: "", badge: null, featured: false },

  // --- Gaming (additional) ---
  { id: "p-psplus", name: "PlayStation Plus Essential", slug: "playstation-plus", categoryId: "cat-gaming", categorySlug: "gaming", description: "Online multiplayer, monthly free games & exclusive discounts.", pricePaise: 29900, mrpPaise: 49900, duration: "3 Months", imageUrl: "", badge: null, featured: false },

  // --- VPN & Security (additional) ---
  { id: "p-surfshark", name: "Surfshark VPN", slug: "surfshark-vpn", categoryId: "cat-vpn", categorySlug: "vpn-security", description: "Unlimited devices, CleanWeb ad-blocker & split tunneling.", pricePaise: 59900, mrpPaise: 1199900, duration: "2 Years", imageUrl: "", badge: null, featured: false },

  // --- Learning (additional) ---
  { id: "p-udemy", name: "Udemy Business", slug: "udemy-business", categoryId: "cat-learning", categorySlug: "learning", description: "6,000+ curated courses for teams — tech, business & design.", pricePaise: 99900, mrpPaise: 2999900, duration: "1 Year", imageUrl: "", badge: null, featured: false },
  { id: "p-skillshare", name: "Skillshare Premium", slug: "skillshare-premium", categoryId: "cat-learning", categorySlug: "learning", description: "Unlimited classes in design, illustration, photo & video.", pricePaise: 49900, mrpPaise: 1319900, duration: "1 Year", imageUrl: "", badge: null, featured: false },

  // --- Design & Creative (additional) ---
  { id: "p-procreate", name: "Procreate Dreams", slug: "procreate-dreams", categoryId: "cat-design", categorySlug: "design-creative", description: "Professional 2D animation studio for iPad.", pricePaise: 49900, mrpPaise: 99900, duration: "Lifetime", imageUrl: "", badge: null, featured: false },
];

// Names used to synthesize the live delivery ticker when the DB is empty.
export const sampleBuyers: { buyerName: string; city: string }[] = [
  { buyerName: "Aarav S.", city: "Mumbai" },
  { buyerName: "Diya P.", city: "Bengaluru" },
  { buyerName: "Vihaan R.", city: "Delhi" },
  { buyerName: "Ananya K.", city: "Hyderabad" },
  { buyerName: "Kabir M.", city: "Pune" },
  { buyerName: "Ishita J.", city: "Chennai" },
  { buyerName: "Reyansh G.", city: "Kolkata" },
  { buyerName: "Saanvi T.", city: "Ahmedabad" },
  { buyerName: "Arjun N.", city: "Jaipur" },
  { buyerName: "Myra D.", city: "Surat" },
];

/** Build a fallback delivery-proof feed deterministically (no DB required). */
export function syntheticDeliveryProofs(count = 12): DeliveryProof[] {
  const pool = products.filter((p) => p.featured || p.badge);
  const now = Date.now();
  return Array.from({ length: count }).map((_, i) => {
    const buyer = sampleBuyers[i % sampleBuyers.length];
    const product = pool[i % pool.length];
    return {
      id: `proof-${i}`,
      productName: product.name,
      buyerName: buyer.buyerName,
      city: buyer.city,
      createdAt: new Date(now - i * 1000 * 60 * 7).toISOString(),
    };
  });
}
