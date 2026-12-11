"use server";

import { revalidatePath } from "next/cache";
import { getGroupAdd, saveGroupAdd } from "@/lib/group-add";

/** Marks a person as added / invited (or undoes it). */
export async function toggleGroupPerson(fd: FormData) {
  const phone = String(fd.get("phone") ?? "");
  const list = await getGroupAdd();
  const p = list.items.find((x) => x.phone === phone);
  if (!p) return;
  p.done = !p.done;
  p.doneAt = p.done ? Date.now() : undefined;
  await saveGroupAdd(list);
  revalidatePath("/admin/group");
  revalidatePath("/admin");
}
