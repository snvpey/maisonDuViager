"use server";

import { redirect } from "next/navigation";
import { previewUrl, requireStaff, revalidateSite, str, type ActionState } from "@/lib/admin";

/** Pages : « Enregistrer le brouillon » / « Aperçu » gardent les changements dans `draft` ; « Publier » les met en ligne. */
export async function savePage(_: ActionState, f: FormData): Promise<ActionState> {
  const { supabase } = await requireStaff();
  const key = str(f, "key");
  const intent = str(f, "intent");
  const fields = { h1: str(f, "h1"), body: str(f, "body"), meta_title: str(f, "meta_title"), meta_description: str(f, "meta_description") };
  if (!fields.h1) return { error: "Le titre de la page (H1) est obligatoire." };
  if (!fields.meta_title) return { error: "Le titre SEO est obligatoire." };
  if (fields.meta_title.length > 70) return { error: `Le titre SEO fait ${fields.meta_title.length} caractères : 70 maximum (idéal 50 à 60).` };
  if (fields.meta_description.length > 170) return { error: `La description SEO fait ${fields.meta_description.length} caractères : 170 maximum (idéal 150 à 160).` };

  const update = intent === "publish" ? { ...fields, draft: null, updated_at: new Date().toISOString() } : { draft: fields };
  const { data, error } = await supabase.from("pages").update(update).eq("key", key).select("path").single();
  if (error) return { error: `Enregistrement impossible : ${error.message}` };

  if (intent === "preview") return { ok: "Brouillon enregistré. L'aperçu s'ouvre dans un nouvel onglet.", preview: previewUrl(data.path) };
  if (intent === "publish") {
    revalidateSite();
    return { ok: "Page publiée : les modifications sont en ligne." };
  }
  return { ok: "Brouillon enregistré. Il n'est pas encore visible sur le site." };
}

export async function discardDraft(f: FormData) {
  const { supabase } = await requireStaff();
  await supabase.from("pages").update({ draft: null }).eq("key", str(f, "key"));
  redirect(`/admin/pages/${str(f, "key")}`);
}
