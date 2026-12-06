import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Tetra Digital Services";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tetra.digital";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} — Premium Digital Subscriptions, Delivered Instantly`,
    template: `%s · ${siteName}`,
  },
  description:
    "Buy premium digital subscriptions — OTT, music, AI tools, design & more — at unbeatable prices. Instant delivery, secure WhatsApp checkout.",
  keywords: [
    "digital subscriptions",
    "Netflix",
    "Spotify",
    "ChatGPT Plus",
    "Canva Pro",
    "WhatsApp checkout",
    "Tetra Digital",
  ],
  openGraph: {
    title: siteName,
    description: "Premium digital subscriptions, delivered in minutes.",
    url: siteUrl,
    siteName,
    type: "website",
  },
  twitter: { card: "summary_large_image", title: siteName },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
