"use server";

import { previewUrl, requireStaff, revalidateSite, str, type ActionState } from "@/lib/admin";

const KINDS = ["hero", "text", "listings", "categories", "regions", "sell"];

/** Sections de l'accueil : même logique brouillon / aperçu / publication que les pages. */
export async function saveSection(_: ActionState, f: FormData): Promise<ActionState> {
  const { supabase } = await requireStaff();
  const id = Number(f.get("id"));
  const intent = str(f, "intent");
  const cta_url = str(f, "cta_url");
  if (cta_url && !/^(\/|https:\/\/)/.test(cta_url)) return { error: "Le lien du bouton doit commencer par « / » (page du site) ou « https:// »." };
  const fields = {
    title: str(f, "title"),
    body: str(f, "body"),
    cta_label: str(f, "cta_label"),
    cta_url,
    image_path: str(f, "image_path") || null,
    visible: f.get("visible") === "on",
  };
  const { error } = await supabase.from("home_sections").update(intent === "publish" ? { ...fields, draft: null } : { draft: fields }).eq("id", id);
  if (error) return { error: `Enregistrement impossible : ${error.message}` };
  if (intent === "preview") return { ok: "Brouillon enregistré.", preview: previewUrl("/") };
  if (intent === "publish") {
    revalidateSite();
    return { ok: "Section publiée." };
  }
  return { ok: "Brouillon enregistré (pas encore en ligne)." };
}

export async function addSection(f: FormData) {
  const { supabase } = await requireStaff();
  const kind = str(f, "kind");
  if (!KINDS.includes(kind)) return;
  const { data } = await supabase.from("home_sections").select("position").order("position", { ascending: false }).limit(1);
  await supabase.from("home_sections").insert({ kind, title: "Nouvelle section", visible: false, position: (data?.[0]?.position ?? 0) + 1 });
  revalidateSite();
}

export async function moveSection(f: FormData) {
  const { supabase } = await requireStaff();
  const id = Number(f.get("id"));
  const dir = Number(f.get("dir"));
  const { data } = await supabase.from("home_sections").select("id, position").order("position");
  const list = data ?? [];
  const i = list.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await Promise.all(list.map((s, position) => supabase.from("home_sections").update({ position }).eq("id", s.id)));
  revalidateSite();
}

export async function deleteSection(f: FormData) {
  const { supabase } = await requireStaff();
  await supabase.from("home_sections").delete().eq("id", Number(f.get("id")));
  revalidateSite();
}
