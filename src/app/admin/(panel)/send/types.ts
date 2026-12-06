export type QueueKind = "leads" | "followup" | "renew" | "expired" | "winback";
/** Template set: website leads and WhatsApp-chat leads get different first lines. */
export type TemplateKey = QueueKind | "leadsChat";

export interface QueueItem {
  id: string;
  phone: string; // with country code, e.g. 919876543210
  name: string;
  /** Short line under the number: what they wanted / which plan. */
  info: string;
  /** Values for the template placeholders. */
  vars: Record<string, string>;
  lang: "H" | "E";
  /** Which default template to use (chat leads differ from website leads). */
  tpl: TemplateKey;
}

export const PLACEHOLDERS = ["{naam}", "{chahiye}", "{plan}", "{date}", "{code}"] as const;

export const DEFAULT_TEMPLATES: Record<TemplateKey, { H: string; E: string }> = {
  leads: {
    H:
      "Hi {naam} 👋 Tetra Digital Services se message hai.\n" +
      "Aapne website par *{chahiye}* dekha tha.\n\n" +
      "🎁 Aapke pehle order par *10% OFF* hai (code *{code}*).\n" +
      "Kaunsa plan chahiye? Main details bhej deta hu 😊",
    E:
      "Hi {naam} 👋 This is Tetra Digital Services.\n" +
      "You checked *{chahiye}* on our website.\n\n" +
      "🎁 You get *10% OFF* on your first order (code *{code}*).\n" +
      "Which plan would you like? I'll send the details 😊",
  },
  leadsChat: {
    H:
      "Hi 👋 Tetra Digital Services se message hai.\n" +
      "Aapne pehle *{chahiye}* ke baare me poocha tha.\n\n" +
      "🎁 Abhi pehle order par *10% OFF* chal raha hai (code *{code}*).\n" +
      "Kaunsa plan chahiye? Main details bhej deta hu 😊",
    E:
      "Hi 👋 This is Tetra Digital Services.\n" +
      "You had asked us about *{chahiye}* earlier.\n\n" +
      "🎁 Right now you get *10% OFF* on your first order (code *{code}*).\n" +
      "Which plan would you like? I'll send the details 😊",
  },
  followup: {
    H:
      "Hi {naam} 👋 Tetra Digital Services se.\n" +
      "*{chahiye}* ka plan abhi bhi chahiye? 10% OFF (code *{code}*) abhi bhi chalu hai ✅\n" +
      "Reply karo, 2 minute me activate kar dete hai 🚀",
    E:
      "Hi {naam} 👋 Tetra Digital Services here.\n" +
      "Still looking for *{chahiye}*? Your 10% OFF (code *{code}*) is still active ✅\n" +
      "Reply and we'll activate it in 2 minutes 🚀",
  },
  renew: {
    H:
      "Hi {naam} 👋 Aapka *{plan}* plan *{date}* ko khatam ho raha hai ⏰\n" +
      "Abhi renew karo, bina break ke chalta rahega ✅\n" +
      "Bas *RENEW* likh kar bhejo 👇\n\n*TETRA DIGITAL SERVICES* ❤️",
    E:
      "Hi {naam} 👋 Your *{plan}* plan expires on *{date}* ⏰\n" +
      "Renew now to keep watching without any break ✅\n" +
      "Just reply *RENEW* 👇\n\n*TETRA DIGITAL SERVICES* ❤️",
  },
  expired: {
    H:
      "Hi {naam} 👋 Aapka *{plan}* plan *{date}* ko khatam ho gaya hai ⏰\n" +
      "Aaj hi renew karo aur phir se dekhna shuru karo ✅\n" +
      "Bas *RENEW* likh kar bhejo 👇\n\n*TETRA DIGITAL SERVICES* ❤️",
    E:
      "Hi {naam} 👋 Your *{plan}* plan expired on *{date}* ⏰\n" +
      "Renew today and start watching again ✅\n" +
      "Just reply *RENEW* 👇\n\n*TETRA DIGITAL SERVICES* ❤️",
  },
  winback: {
    H:
      "Hi {naam} 👋 Tetra Digital Services se.\n" +
      "Aapka *{plan}* plan *{date}* ko khatam ho gaya tha.\n\n" +
      "🎁 Purane customers ke liye abhi special price chal raha hai.\n" +
      "Phir se shuru karna hai? Bas *RENEW* likh kar bhejo 👇\n\n*TETRA DIGITAL SERVICES* ❤️",
    E:
      "Hi {naam} 👋 Tetra Digital Services here.\n" +
      "Your *{plan}* plan ended on *{date}*.\n\n" +
      "🎁 We have a special price for returning customers right now.\n" +
      "Want to start again? Just reply *RENEW* 👇\n\n*TETRA DIGITAL SERVICES* ❤️",
  },
};

export function fillTemplate(tpl: string, vars: Record<string, string>) {
  return tpl
    .replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m))
    .replace(/Hi  +/g, "Hi ")
    .replace(/[ \t]+\n/g, "\n");
}
