import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Netflix, ZEE5, Sony LIV, Prime Video Subscription at Lowest Price | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Buy Netflix 4K (₹199), ZEE5 Premium (₹299/year), Sony LIV (₹299/year), Sony LIV + ZEE5 combo (₹888), Prime Video (₹299/year), JioHotstar (₹500/year) and more at the lowest price in India. Order on WhatsApp, activated in minutes.",
  keywords: [
    "zee5 subscription",
    "zee5 premium price",
    "sony liv subscription",
    "sony liv zee5 combo",
    "netflix subscription cheap",
    "netflix 4k 199",
    "prime video subscription 1 year",
    "jiohotstar subscription",
    "ott subscription cheap india",
    "ott offers",
    "Tetra Digital",
  ],
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE_NAME} — OTT subscriptions at the lowest price`,
    description: "Netflix 4K ₹199 · ZEE5 ₹299/year · Sony LIV + ZEE5 ₹888 · Prime Video ₹299/year. Order on WhatsApp.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: "OTT subscriptions at the lowest price. Order on WhatsApp." },
  robots: { index: true, follow: true },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
