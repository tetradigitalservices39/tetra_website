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

/** iPhone/iPad: let wa.me open the app as usual. */
export function isIos() {
  return typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

/** PC (Mac/Windows Chrome): no WhatsApp app is opened, the number and message are shown for copying instead. */
export function isPc() {
  return typeof navigator !== "undefined" && !isAndroid() && !isIos();
}

export const COPY_EVENT = "tetra-copy-chat";

/** Shows the copy box (see PcCopyDialog) for this number and message. */
export function showCopyBox(phone: string, text: string) {
  window.dispatchEvent(new CustomEvent(COPY_EVENT, { detail: { phone: phone.replace(/\D/g, ""), text } }));
}

/**
 * Click handler for any wa.me link: on Android it opens WhatsApp Business directly
 * (works offline); on a PC it shows the number and message to copy into WhatsApp Web
 * (no new WhatsApp window); on iPhone the normal link opens.
 */
export function openWhatsAppOnClick(e: { preventDefault(): void }, href: string) {
  const p = parseWaMe(href);
  if (!p) return;
  if (isAndroid()) {
    e.preventDefault();
    window.location.href = waAppUrl(p.phone, p.text);
  } else if (isPc()) {
    e.preventDefault();
    showCopyBox(p.phone, p.text);
  }
}
