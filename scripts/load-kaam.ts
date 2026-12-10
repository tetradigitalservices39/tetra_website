/**
 * Loads the "Aaj ke kaam" list (made from the WhatsApp chats) into the Setting table.
 * Usage: npx tsx scripts/load-kaam.ts <path-to-kaam.json>
 * The JSON file holds customer numbers, so keep it outside the repo.
 */
import { readFileSync } from "node:fs";
import { prisma } from "../src/lib/prisma";
import { saveKaam, type KaamList } from "../src/lib/kaam";

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("Usage: npx tsx scripts/load-kaam.ts <path-to-kaam.json>");
  const list = JSON.parse(readFileSync(file, "utf8")) as KaamList;
  const ids = new Set<string>();
  for (const i of list.items) {
    if (!/^\d{10,15}$/.test(i.phone)) throw new Error(`Bad phone in item ${i.id}`);
    if (!["replace", "buy", "reply", "lead", "win"].includes(i.type)) throw new Error(`Bad type in item ${i.id}`);
    if (ids.has(i.id)) throw new Error(`Duplicate id ${i.id}`);
    ids.add(i.id);
  }
  await saveKaam(list);
  console.log(`Loaded ${list.items.length} items (${list.made}).`);
}

main().finally(() => prisma.$disconnect());
