"use server";

import { revalidatePath } from "next/cache";
import { getKaam, saveKaam } from "@/lib/kaam";

/** Marks one item done (or not done again). */
export async function toggleKaam(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const list = await getKaam();
  const item = list.items.find((i) => i.id === id);
  if (!item) return;
  item.done = !item.done;
  item.changedAt = Date.now();
  delete item.auto;
  await saveKaam(list);
  revalidatePath("/admin/kaam");
  revalidatePath("/admin/sprint");
  revalidatePath("/admin");
}
