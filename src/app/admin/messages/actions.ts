"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin";

export async function setRead(f: FormData) {
  const { supabase } = await requireStaff();
  const read = f.get("read") === "1";
  await supabase.from("messages").update({ read }).eq("id", Number(f.get("id")));
  revalidatePath("/admin", "layout");
  // Rester sur le message le marquerait de nouveau comme lu : retour à la liste.
  if (!read) redirect("/admin/messages");
}

export async function deleteMessage(f: FormData) {
  const { supabase } = await requireStaff();
  await supabase.from("messages").delete().eq("id", Number(f.get("id")));
  revalidatePath("/admin", "layout");
  redirect("/admin/messages");
}
