import { GROUP_LINK } from "@/lib/offer";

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
  /** No chat with us yet (website lead / never replied): timer, daily limit and pause apply. */
  isNew: boolean;
}

export const PLACEHOLDERS = ["{naam}", "{chahiye}", "{plan}", "{date}", "{code}", "{group}"] as const;

/**
 * A few texts per list, used in turn, so the messages do not all look the same.
 * First messages to leads have no link (links to strangers look like spam);
 * customers get the offers group link.
 */
export const DEFAULT_TEMPLATES: Record<TemplateKey, { H: string; E: string }[]> = {
  leads: [
    {
      H: "Hi {naam} 👋 Tetra Digital Services se. Aapne website par *{chahiye}* dekha tha, abhi bhi chahiye? Pehle order par 10% OFF hai 😊",
      E: "Hi {naam} 👋 Tetra Digital Services here. You checked *{chahiye}* on our website, still interested? 10% OFF on your first order 😊",
    },
    {
      H: "Namaste 🙏 Tetra Digital se baat kar rahe hai. *{chahiye}* ka plan dekh rahe the? Bataiye kitne mahine ka chahiye.",
      E: "Hello 🙏 Tetra Digital here. Were you looking at the *{chahiye}* plan? Tell me how many months you need.",
    },
    {
      H: "Hi 👋 Aapne *{chahiye}* ke liye website check ki thi. Koi sawaal ho to puchiye, pehle order par code *{code}* se 10% kam lagega.",
      E: "Hi 👋 You checked *{chahiye}* on our website. Any questions? Code *{code}* gives 10% off your first order.",
    },
  ],
  leadsChat: [
    {
      H: "Hi 👋 Tetra Digital Services se. Aapne pehle *{chahiye}* ke baare me poocha tha, abhi bhi chahiye? 😊",
      E: "Hi 👋 Tetra Digital Services here. You had asked about *{chahiye}* earlier, still need it? 😊",
    },
    {
      H: "Namaste 🙏 Tetra Digital se. *{chahiye}* ke naye plans aaye hai, kam price me. Details bheju?",
      E: "Hello 🙏 Tetra Digital here. New *{chahiye}* plans are available at a lower price. Shall I send details?",
    },
    {
      H: "Hi 👋 kaise ho? Pehle aapne *{chahiye}* ke liye message kiya tha. Abhi pehle order par 10% OFF hai, chahiye to batana.",
      E: "Hi 👋 how are you? You had messaged us about *{chahiye}*. There's 10% OFF on the first order now, let me know.",
    },
  ],
  followup: [
    {
      H: "Hi {naam} 👋 *{chahiye}* ka plan abhi bhi chahiye? Reply karo, 2 min me activate kar dete hai.",
      E: "Hi {naam} 👋 Still want the *{chahiye}* plan? Reply and we'll activate it in 2 minutes.",
    },
    {
      H: "Hi 👋 bas yaad dila raha tha, *{chahiye}* par 10% OFF (code *{code}*) abhi bhi chalu hai.",
      E: "Hi 👋 just a reminder, 10% OFF on *{chahiye}* (code *{code}*) is still on.",
    },
    {
      H: "Namaste 🙏 *{chahiye}* ke baare me kuch poochna ho to batao, madad kar dete hai.",
      E: "Hello 🙏 If you have any question about *{chahiye}*, just ask, happy to help.",
    },
  ],
  renew: [
    {
      H: "Hi {naam} 👋 Aapka *{plan}* plan *{date}* ko khatam ho raha hai ⏰\nRenew ke liye bas *RENEW* likho 👇\n\n👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n{group}",
      E: "Hi {naam} 👋 Your *{plan}* plan expires on *{date}* ⏰\nTo renew, just reply *RENEW* 👇\n\n👥 Join our offers group, lucky members get free gifts 🎁\n{group}",
    },
    {
      H: "Hi {naam} 👋 *{plan}* {date} ko khatam hoga. Bina break ke chalu rakhna hai? *RENEW* likho 👇\n\n👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n{group}",
      E: "Hi {naam} 👋 *{plan}* ends on {date}. Want to keep it running? Reply *RENEW* 👇\n\n👥 Join our offers group, lucky members get free gifts 🎁\n{group}",
    },
    {
      H: "Namaste 🙏 Aapke *{plan}* ki validity {date} tak hai. Renew karna ho to bata dena ✅\n\n👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n{group}",
      E: "Hello 🙏 Your *{plan}* is valid till {date}. Let me know if you want to renew ✅\n\n👥 Join our offers group, lucky members get free gifts 🎁\n{group}",
    },
  ],
  expired: [
    {
      H: "Hi {naam} 👋 Aapka *{plan}* plan *{date}* ko khatam ho gaya ⏰\nPhir se shuru karne ke liye *RENEW* likho 👇\n\n👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n{group}",
      E: "Hi {naam} 👋 Your *{plan}* plan expired on *{date}* ⏰\nReply *RENEW* to start again 👇\n\n👥 Join our offers group, lucky members get free gifts 🎁\n{group}",
    },
    {
      H: "Hi {naam} 👋 *{plan}* {date} ko khatam ho gaya. Wapas chalu karein? *RENEW* likho 👇\n\n👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n{group}",
      E: "Hi {naam} 👋 *{plan}* ended on {date}. Shall we start it again? Reply *RENEW* 👇\n\n👥 Join our offers group, lucky members get free gifts 🎁\n{group}",
    },
    {
      H: "Namaste 🙏 Aapka *{plan}* {date} se band hai. Renew karna ho to reply karo ✅\n\n👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n{group}",
      E: "Hello 🙏 Your *{plan}* has been off since {date}. Reply if you want to renew ✅\n\n👥 Join our offers group, lucky members get free gifts 🎁\n{group}",
    },
  ],
  winback: [
    {
      H: "Hi {naam} 👋 Tetra Digital Services se. Aapka *{plan}* plan *{date}* ko khatam hua tha.\nPurane customers ke liye special price hai, *RENEW* likho 👇\n\n👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n{group}",
      E: "Hi {naam} 👋 Tetra Digital Services here. Your *{plan}* plan ended on *{date}*.\nSpecial price for returning customers, reply *RENEW* 👇\n\n👥 Join our offers group, lucky members get free gifts 🎁\n{group}",
    },
    {
      H: "Hi {naam} 👋 Bahut din ho gaye! Aapka *{plan}* {date} ko khatam hua tha. Wapas aane par special price milega 🎁\n\n👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n{group}",
      E: "Hi {naam} 👋 It's been a while! Your *{plan}* ended on {date}. Come back and get a special price 🎁\n\n👥 Join our offers group, lucky members get free gifts 🎁\n{group}",
    },
    {
      H: "Namaste 🙏 Tetra Digital se. Naye OTT plans aaye hai, purane customers ke liye kam price. Dekhna hai?\n\n👥 Offers group join karo, lucky members ko free gifts bhi milte hai 🎁\n{group}",
      E: "Hello 🙏 Tetra Digital here. New OTT plans are in, with lower prices for old customers. Want to see?\n\n👥 Join our offers group, lucky members get free gifts 🎁\n{group}",
    },
  ],
};

/** Same person always gets the same text; the next person gets another one. */
export function pickTemplate(key: TemplateKey, lang: "H" | "E", phone: string) {
  const list = DEFAULT_TEMPLATES[key];
  let h = 0;
  for (const c of phone) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return list[h % list.length][lang];
}

export function fillTemplate(tpl: string, vars: Record<string, string>) {
  const all: Record<string, string> = { group: GROUP_LINK, ...vars };
  return tpl
    .replace(/\{(\w+)\}/g, (m, k) => (k in all ? all[k] : m))
    .replace(/Hi  +/g, "Hi ")
    .replace(/[ \t]+\n/g, "\n");
}
