"use server";

import { revalidatePath } from "next/cache";
import { requireStaff, str, type ActionState } from "@/lib/admin";
import { serviceClient } from "@/lib/supabase/service";

/** Crée un compte (e-mail + mot de passe provisoire) avec le rôle choisi. Réservé aux administrateurs. */
export async function createUser(_: ActionState, f: FormData): Promise<ActionState> {
  await requireStaff("admin");
  const email = str(f, "email").toLowerCase();
  const password = String(f.get("password") ?? "");
  const role = str(f, "role") === "admin" ? "admin" : "editor";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Adresse e-mail invalide." };
  if (password.length < 12) return { error: "Le mot de passe provisoire doit faire au moins 12 caractères." };
  const admin = serviceClient();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return { error: error.message.includes("already") ? "Un compte existe déjà avec cet e-mail." : `Création impossible : ${error.message}` };
  const { error: e2 } = await admin.from("profiles").insert({ id: data.user.id, email, role });
  if (e2) return { error: `Compte créé mais rôle non enregistré : ${e2.message}` };
  revalidatePath("/admin/utilisateurs");
  return { ok: `Compte créé pour ${email}. Transmettez-lui le mot de passe provisoire de vive voix.` };
}

export async function setRole(f: FormData) {
  const { user } = await requireStaff("admin");
  const id = str(f, "id");
  if (id === user.id) return; // on ne retire pas ses propres droits
  await serviceClient().from("profiles").update({ role: str(f, "role") === "admin" ? "admin" : "editor" }).eq("id", id);
  revalidatePath("/admin/utilisateurs");
}

export async function deleteUser(f: FormData) {
  const { user } = await requireStaff("admin");
  const id = str(f, "id");
  if (id === user.id) return;
  await serviceClient().auth.admin.deleteUser(id);
  revalidatePath("/admin/utilisateurs");
}
