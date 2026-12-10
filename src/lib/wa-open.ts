/**
 * Opening WhatsApp without internet.
 *
 * A wa.me link is a web address, so with no internet Chrome can show "no internet"
 * instead of opening WhatsApp. On Android we instead hand the chat straight to the
 * WhatsApp Business app (package com.whatsapp.w4b), which needs no internet to open
 * and sends the message by itself when the connection is back.
 * If WhatsApp Business is not installed, Chrome falls back to the wa.me page.
 */
export const WA_BUSINESS_PACKAGE = "com.whatsapp.w4b";

export function waMeUrl(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function waAppUrl(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "");
  const fallback = encodeURIComponent(waMeUrl(digits, text));
  return `intent://send/?phone=${digits}&text=${encodeURIComponent(text)}#Intent;scheme=whatsapp;package=${WA_BUSINESS_PACKAGE};S.browser_fallback_url=${fallback};end`;
}

export function isAndroid() {
  return typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);
}

/** Reads phone and text back out of a wa.me link. */
export function parseWaMe(href: string): { phone: string; text: string } | null {
  try {
    const u = new URL(href);
    if (u.hostname !== "wa.me") return null;
    return { phone: u.pathname.replace(/\D/g, ""), text: u.searchParams.get("text") ?? "" };
  } catch {
    return null;
  }
}

/**
 * Click handler for any wa.me link: on Android it opens WhatsApp Business directly
 * (works offline); elsewhere the normal link opens.
 */
export function openWhatsAppOnClick(e: { preventDefault(): void }, href: string) {
  if (!isAndroid()) return;
  const p = parseWaMe(href);
  if (!p) return;
  e.preventDefault();
  window.location.href = waAppUrl(p.phone, p.text);
}
