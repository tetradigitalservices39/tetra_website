// ----------------------------------------------------------------------------
// OTT offers Tetra Digital actually sells, with the owner's current prices.
// Used by the posters on the home page and by the SEO pages at /ott/<slug>.
// Change a price here and both update.
// ----------------------------------------------------------------------------

import { WHATSAPP_NUMBER } from "./whatsapp";

export interface OfferPlan {
  label: string; // e.g. "1 Month · 1 Device"
  price: number; // rupees
  note?: string;
}

export interface Offer {
  slug: string; // URL: /ott/<slug>
  until?: string; // last day of a limited sale (YYYY-MM-DD, IST); hidden from posters after that
  name: string; // shown on posters
  title: string; // <title> / H1 phrase people search for
  glyph?: string; // key in brandGlyphs for the vector logo
  mono: string; // fallback monogram
  color: string; // poster colour (brand-ish)
  color2: string;
  tag?: string; // ribbon on the poster
  tagline: string;
  plans: OfferPlan[];
  points: string[]; // short benefits
  keywords: string[];
  about: string; // paragraph for the SEO page
  faqs: { q: string; a: string }[];
}

const COMMON_FAQ = [
  {
    q: "Payment kaise karna hai?",
    a: "WhatsApp par order bhejo, UPI se payment karo aur screenshot bhej do. Usi waqt activation shuru ho jata hai.",
  },
  {
    q: "Activation kitni der me hota hai?",
    a: "Zyada tar 2 se 15 minute me. TV ke liye TV code se login karke dete hai, mobile ke liye number/OTP se.",
  },
  {
    q: "Beech me band ho gaya to?",
    a: "Poore plan ke time tak support milta hai. WhatsApp par batao, replacement ya fix turant karte hai.",
  },
];

export const OFFERS: Offer[] = [
  {
    slug: "winter-sale-zee5-sonyliv-jiohotstar",
    until: "2026-12-14",
    name: "❄️ Winter Sale",
    title: "Winter Sale: ZEE5 + Sony LIV + JioHotstar Combo",
    mono: "❄",
    color: "#0a2a5c",
    color2: "#040f26",
    tag: "14 Dec tak",
    tagline: "ZEE5 · Sony LIV · JioHotstar — 1 saal, aapke number par",
    plans: [
      { label: "Koi bhi 1 · 1 Year · Your number", price: 500 },
      { label: "Koi bhi 2 · 1 Year · Your number", price: 888 },
      { label: "Teeno saath · 1 Year · Your number", price: 1111, note: "Official ₹3,597" },
    ],
    points: ["ZEE5, Sony LIV ya JioHotstar — koi bhi chuno", "1 saal, aapke apne number par", "TV + mobile, turant activation"],
    keywords: ["zee5 sony liv hotstar combo", "ott combo offer", "winter sale ott", "zee5 sonyliv jiohotstar 1 year", "ott combo 1111"],
    about:
      "Winter Weekend Sale (12–14 Dec): ZEE5, Sony LIV aur JioHotstar — 1 saal, aapke apne number par. Koi bhi 1 ₹500, koi bhi 2 ₹888, aur teeno saath sirf ₹1111 (official price ₹3,597). Offer Sunday 14 Dec raat 12 baje tak.",
    faqs: [
      { q: "Koi bhi 2 me kaunse le sakte hai?", a: "ZEE5, Sony LIV aur JioHotstar me se koi bhi 2 — ₹888 me, 1 saal, aapke number par." },
      { q: "Offer kab tak hai?", a: "Sunday 14 Dec 2026, raat 12 baje tak." },
      ...COMMON_FAQ,
    ],
  },
  {
    slug: "netflix-premium-4k",
    name: "Netflix 4K",
    title: "Netflix Premium 4K Subscription",
    glyph: "netflix-premium-4k",
    mono: "N",
    color: "#E50914",
    color2: "#7a0410",
    tag: "Bestseller",
    tagline: "4K UHD on your TV, at the lowest price",
    plans: [
      { label: "1 Month · 1 Device", price: 199 },
      { label: "1 Year · 1 Device", price: 1200 },
      { label: "1 Year · 2 Devices", price: 2000 },
    ],
    points: ["4K UHD + HDR", "TV login with TV code", "Household update solution included"],
    keywords: ["netflix subscription", "netflix 4k 199", "cheap netflix premium india", "netflix 1 year plan price", "netflix tv login"],
    about:
      "Netflix Premium 4K sirf ₹199 me 1 mahine ke liye, ya ₹1200 me poore saal. Aapke TV par TV code se 2 minute me login, aur household update ka solution bhi saath me — website par number daalo, device update ho jata hai.",
    faqs: [
      { q: "Netflix TV par kaise chalega?", a: "TV par Netflix kholo, 'Sign in with code' dabao. Jo code aaye wo hame bhejo ya hamari website par daalo — TV login ho jayega." },
      { q: "Household ka message aaye to?", a: "Hamari household website par apna number daalo aur 'Update My Device' dabao, 1 minute me theek ho jata hai." },
      ...COMMON_FAQ,
    ],
  },
  {
    slug: "zee5-premium",
    name: "ZEE5 Premium",
    title: "ZEE5 Premium Subscription 1 Year",
    mono: "Z5",
    color: "#8230C6",
    color2: "#3b0d63",
    tagline: "1 year — sharing or on your own number",
    plans: [
      { label: "1 Year · Sharing · 1 Device", price: 299 },
      { label: "1 Year · Your number · 5 Devices", price: 499 },
    ],
    points: ["Sharing plan for 1 device", "Or on your own number, 5 devices", "All ZEE5 originals & movies"],
    keywords: ["zee5 subscription", "zee5 premium 1 year price", "zee5 cheap offer", "zee5 299", "zee5 subscription on my number"],
    about:
      "ZEE5 Premium 1 saal: sharing plan (1 device) ₹299, ya aapke apne mobile number par 5 device ke saath ₹499. Sony LIV bhi saath lo to dono sirf ₹888.",
    faqs: [
      { q: "Sharing aur apne number wale plan me kya fark hai?", a: "Sharing (₹299) me ek device par hamara login milta hai. Apne number wale (₹499) me aapke number par OTP se activate hota hai aur 5 device par chalta hai." },
      { q: "Sony LIV ke saath combo hai?", a: "Haan, Sony LIV + ZEE5 dono 1 saal ke liye sirf ₹888." },
      ...COMMON_FAQ,
    ],
  },
  {
    slug: "sonyliv-premium",
    name: "Sony LIV Premium",
    title: "Sony LIV Premium Subscription 1 Year",
    mono: "SL",
    color: "#1f2937",
    color2: "#0b0f17",
    tagline: "Cricket, shows & movies for 1 year",
    plans: [
      { label: "1 Year · Sharing · 1 Device", price: 299 },
      { label: "1 Year · Your number · 5 Devices", price: 499 },
    ],
    points: ["Sharing plan for 1 device", "Or on your own number, 5 devices", "Live sports + Sony originals"],
    keywords: ["sony liv subscription", "sonyliv premium 1 year price", "sony liv cheap", "sony liv 299", "sony liv on my number"],
    about:
      "Sony LIV Premium 1 saal: sharing plan (1 device) ₹299, ya aapke apne number par 5 device ke saath ₹499. Live cricket, shows aur movies. ZEE5 saath lo to dono ₹888.",
    faqs: [
      { q: "OTP kis liye chahiye?", a: "Sony LIV aapke number par activate karne ke liye ek OTP aata hai, wahi bhejna hota hai." },
      ...COMMON_FAQ,
    ],
  },
  {
    slug: "sonyliv-zee5-combo",
    name: "Sony LIV + ZEE5",
    title: "Sony LIV + ZEE5 Combo Offer",
    mono: "S+Z",
    color: "#FFCF00",
    color2: "#f29a05",
    tag: "Combo deal",
    tagline: "Both apps for 1 year — save ₹110",
    plans: [{ label: "1 Year · Both apps · Your number", price: 888, note: "Alag-alag ₹998" }],
    points: ["Sony LIV Premium + ZEE5 Premium", "Both on your own number", "5 devices each"],
    keywords: ["sony liv zee5 combo", "zee5 sony liv offer", "sony liv and zee5 together price", "ott combo offer india"],
    about:
      "Sony LIV Premium aur ZEE5 Premium dono 1 saal ke liye sirf ₹888 (alag-alag ₹998). Dono aapke apne number par, 5-5 device.",
    faqs: COMMON_FAQ,
  },
  {
    slug: "amazon-prime-video",
    name: "Prime Video",
    title: "Amazon Prime Video Subscription 1 Year",
    glyph: "amazon-prime-video",
    mono: "PV",
    color: "#00A8E1",
    color2: "#0a3d62",
    tagline: "1 year of Prime Video on your TV",
    plans: [
      { label: "1 Year · Sharing", price: 299 },
      { label: "6 Months · Personal", price: 300 },
      { label: "Full Prime (shopping + video) · 1 Year", price: 850 },
    ],
    points: ["Prime Video app on TV or mobile", "TV activation with code", "Personal account option"],
    keywords: ["prime video subscription", "amazon prime video 1 year price", "prime video 299", "cheap amazon prime india", "prime video personal account"],
    about:
      "Amazon Prime Video 1 saal sharing plan ₹299. Apna personal Prime Video chahiye to 6 mahine ₹300. Shopping + video wala full Prime ₹850 me 1 saal. TV par code se activation.",
    faqs: [
      { q: "Prime Video TV par kaise chalega?", a: "TV par Prime Video app kholo, jo code aaye uska photo bhejo — hum login kar dete hai." },
      ...COMMON_FAQ,
    ],
  },
  {
    slug: "jiohotstar-super",
    name: "JioHotstar Super",
    title: "JioHotstar Super Subscription 1 Year",
    mono: "JH",
    color: "#0f3fbf",
    color2: "#07164a",
    tagline: "Super or Premium, 1 full year",
    plans: [
      { label: "Super · 1 Year · Your number · Multi-device", price: 500 },
      { label: "Premium · 1 Year · Sharing · 1 Device", price: 500 },
    ],
    points: ["Super on your own number, multiple devices", "Premium sharing for 1 device", "Personal Premium also available — ask on WhatsApp"],
    keywords: ["jiohotstar subscription", "hotstar super 1 year price", "hotstar premium 1 year price", "hotstar cheap", "jiohotstar 500"],
    about:
      "JioHotstar Super 1 saal ₹500, aapke apne number par, kai device par. JioHotstar Premium sharing (1 device) bhi ₹500 me 1 saal. Personal Premium bhi milta hai — rate WhatsApp par puchho.",
    faqs: COMMON_FAQ,
  },
  {
    slug: "fancode",
    name: "FanCode",
    title: "FanCode Subscription 1 Year",
    mono: "FC",
    color: "#f15a24",
    color2: "#7a2108",
    tagline: "Live sports, full year",
    plans: [{ label: "1 Year", price: 299 }],
    points: ["Live cricket & football", "Much cheaper than monthly"],
    keywords: ["fancode subscription", "fancode 1 year price", "fancode cheap"],
    about: "FanCode 1 saal sirf ₹299 — monthly se kaafi sasta. Live cricket, football aur baaki sports.",
    faqs: COMMON_FAQ,
  },
  {
    slug: "sun-nxt",
    name: "Sun NXT",
    title: "Sun NXT Subscription 1 Year",
    mono: "SN",
    color: "#ff6a00",
    color2: "#8a1c00",
    tagline: "South movies & shows, 5 devices",
    plans: [{ label: "1 Year · 5 Devices · Your number", price: 499 }],
    points: ["Tamil, Telugu, Malayalam, Kannada", "On your number, 5 devices"],
    keywords: ["sun nxt subscription", "sunnxt 1 year price", "sun nxt cheap"],
    about: "Sun NXT 1 saal ₹499, aapke number par 5 device. Tamil, Telugu, Malayalam, Kannada movies aur shows.",
    faqs: COMMON_FAQ,
  },
  {
    slug: "google-gemini",
    name: "Gemini Pro",
    title: "Google Gemini Pro 18 Months",
    mono: "G",
    color: "#4f7cff",
    color2: "#2a1a7a",
    tag: "AI",
    tagline: "18 months of Gemini + big storage",
    plans: [{ label: "18 Months", price: 449 }],
    points: ["Gemini Pro AI", "Extra Google storage", "18 months"],
    keywords: ["gemini pro subscription", "google gemini 18 months", "gemini pro cheap india"],
    about: "Google Gemini Pro 18 mahine ke liye sirf ₹449, saath me extra Google storage.",
    faqs: COMMON_FAQ,
  },
];

export const offerBySlug = new Map(OFFERS.map((o) => [o.slug, o]));

/** Offers to show today: limited sales disappear after their last day (IST). */
export function activeOffers(now = new Date()) {
  const today = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return OFFERS.filter((o) => !o.until || o.until >= today);
}

export const fromPrice = (o: Offer) => Math.min(...o.plans.map((p) => p.price));

/** WhatsApp link with a ready message for this offer. */
export function offerWaLink(o: Offer, plan?: OfferPlan) {
  const p = plan ?? o.plans[0];
  const text = `Hi Tetra Digital 👋 Mujhe ${o.name} chahiye: ${p.label} – ₹${p.price}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
