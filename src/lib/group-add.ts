import { prisma } from "@/lib/prisma";

/**
 * People to bring into the "OTT OFFERS" WhatsApp group instead of messaging them one by one
 * (old customers and leads whose last chat is over a month old). Made from the WhatsApp backup,
 * kept in the Setting table (key group_add). Customers come first.
 */
export interface GroupPerson {
  phone: string;
  kind: "customer" | "lead";
  saved: boolean; // number is saved in the phone, so it can be added straight from the group
  name: string; // contact name from Business_Contacts_NEW.vcf (e.g. "TD0051 Pri+Ullu Aug25")
  what: string; // last thing they bought
  last: string; // last chat date, YYYY-MM-DD
  buys: number;
  rs: number;
  done?: boolean;
  doneAt?: number;
}

export interface GroupAddList {
  made: string;
  madeAt?: number;
  members: number; // group size when the list was made
  items: GroupPerson[];
}

export const GROUP_ADD_KEY = "group_add";
export const GROUP_MAX = 1024;
/** Per day: added straight from the group (saved contacts) and invite links sent (not saved). Small, so the number stays safe. */
export const DAILY_ADD = 30;
export const DAILY_INVITE = 20;

export async function getGroupAdd(): Promise<GroupAddList> {
  const s = await prisma.setting.findUnique({ where: { key: GROUP_ADD_KEY } });
  if (!s) return { made: "", members: 0, items: [] };
  try {
    const v = JSON.parse(s.value) as GroupAddList;
    return { made: v.made ?? "", madeAt: v.madeAt, members: v.members ?? 0, items: Array.isArray(v.items) ? v.items : [] };
  } catch {
    return { made: "", members: 0, items: [] };
  }
}

export async function saveGroupAdd(list: GroupAddList) {
  const value = JSON.stringify(list);
  await prisma.setting.upsert({ where: { key: GROUP_ADD_KEY }, create: { key: GROUP_ADD_KEY, value }, update: { value } });
}

/** Invite text for people whose number is not saved (they can't be added directly). */
export function inviteText(p: GroupPerson, link: string) {
  const hi = p.kind === "customer" ? "Hi 👋 Aap Tetra Digital ke purane customer ho 🙏" : "Hi 👋 Tetra Digital Services se 🙏";
  return `${hi}\nHamare *OTT OFFERS* group me roz Netflix, Prime, Sony LIV, ZEE5, Hotstar ke sabse sasti deals aati hai 🔥\nJoin karo 👇\n${link}`;
}
