// Public site address for canonical links, sitemap and social cards.
// Set NEXT_PUBLIC_SITE_URL on Vercel to the real domain; otherwise Vercel's production URL is used.
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "Tetra Digital Services";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
