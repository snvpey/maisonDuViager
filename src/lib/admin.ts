import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sessionClient } from "./supabase/server";

export type ActionState = { ok?: string; error?: string; preview?: string };

export const previewUrl = (path: string) => `/api/preview?path=${encodeURIComponent(path)}`;

/** Vérifie la session et le rôle. À appeler en tête de chaque page et action admin (la RLS reste la protection finale). */
export async function requireStaff(role: "editor" | "admin" = "editor") {
  const supabase = await sessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/connexion");
  const { data: profile } = await supabase.from("profiles").select("role, email").eq("id", user.id).maybeSingle();
  if (!profile) redirect("/admin/connexion?error=acces");
  if (role === "admin" && profile.role !== "admin") redirect("/admin?error=role");
  return { supabase, user, role: profile.role as "admin" | "editor" };
}

/** Republie tout le site public (revalidation à la demande, sans redéploiement). */
export const revalidateSite = () => revalidatePath("/", "layout");

export const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export const numOrNull = (f: FormData, k: string) => {
  const v = str(f, k).replace(/\s/g, "").replace(",", ".");
  return v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : NaN;
};
