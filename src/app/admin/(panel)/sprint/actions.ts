"use server";

import { revalidatePath } from "next/cache";
import { getPending, savePending } from "@/lib/sprint";

/** Ticks a pending task (or unticks it). */
export async function togglePending(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const list = await getPending();
  const t = list.find((x) => x.id === id);
  if (!t) return;
  t.done = !t.done;
  await savePending(list);
  revalidatePath("/admin/sprint");
}
