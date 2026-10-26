"use server";

import { redirect } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { setFlash } from "@/lib/flash";
import { SITE_URL } from "@/lib/format";
import { REGIONS } from "@/lib/regions";
import { sessionClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/service";

export type AccountState = { ok?: string; error?: string; fields?: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Champs du profil client, validés côté serveur (inscription et modification). */
function readProfile(f: FormData) {
  const v = (k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);
  const money = (k: string) => {
    const s = v(k).replace(/\s/g, "");
    return s === "" ? null : Number(s);
  };
  const profile = {
    first_name: v("first_name", 80),
    last_name: v("last_name", 80),
    phone: v("phone", 30),
    postal_code: v("postal_code", 10),
    city: v("city", 120),
    max_bouquet: money("max_bouquet"),
    max_rente: money("max_rente"),
    categories: f.getAll("categories").map(String).filter((c) => CATEGORIES.some((x) => x.slug === c)),
    regions: f.getAll("regions").map(String).filter((r) => REGIONS.some((x) => x.slug === r)),
    default_message: v("default_message", 2000),
  };
  const fields: Record<string, string> = {};
  if (!profile.first_name) fields.first_name = "Indiquez votre prénom.";
  if (!profile.last_name) fields.last_name = "Indiquez votre nom.";
  if (!/^[+\d][\d .-]{7,}$/.test(profile.phone)) fields.phone = "Indiquez un numéro de téléphone valide.";
  if (!/^\d{5}$/.test(profile.postal_code)) fields.postal_code = "Le code postal doit contenir 5 chiffres.";
  if (!profile.city) fields.city = "Indiquez votre ville.";
  for (const k of ["max_bouquet", "max_rente"] as const) {
    const n = profile[k];
    if (n !== null && (!Number.isFinite(n) || n < 0)) fields[k] = "Indiquez un montant en euros, sans lettres (ex. 150000).";
  }
  if (profile.default_message && profile.default_message.length < 10) fields.default_message = "Le message prédéfini doit faire au moins 10 caractères (ou restez vide).";
  return { profile, fields };
}

export async function signUp(_: AccountState, f: FormData): Promise<AccountState> {
  const email = String(f.get("email") ?? "").trim().toLowerCase();
  const password = String(f.get("password") ?? "");
  const { profile, fields } = readProfile(f);
  if (!EMAIL.test(email)) fields.email = "Indiquez une adresse e-mail valide.";
  if (password.length < 8) fields.password = "Le mot de passe doit faire au moins 8 caractères.";
  if (f.get("consent") !== "on") fields.consent = "Vous devez accepter la politique de confidentialité.";
  if (Object.keys(fields).length) return { error: "Merci de corriger les champs indiqués.", fields };

  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${SITE_URL}/auth/confirm?next=/mon-compte` } });
  if (error) return { error: error.message.includes("weak") ? "Mot de passe trop faible : mélangez lettres, chiffres et symboles." : `Inscription impossible : ${error.message}` };
  // Supabase ne signale pas un e-mail déjà inscrit (pour ne pas le révéler) : l'utilisateur renvoyé n'a alors aucune identité.
  if (!data.user || data.user.identities?.length === 0) return { error: "Un compte existe déjà avec cet e-mail. Connectez-vous." };

  const { error: e2 } = await serviceClient().from("customers").insert({ id: data.user.id, email, ...profile });
  if (e2) {
    await serviceClient().auth.admin.deleteUser(data.user.id);
    return { error: "Inscription impossible pour le moment. Réessayez." };
  }
  if (data.session) {
    // confirmation e-mail désactivée : compte directement actif
    await setFlash(`Compte créé. Bienvenue, ${profile.first_name} !`);
    redirect("/mon-compte");
  }
  return { ok: `Presque terminé : cliquez sur le lien envoyé à ${email} pour activer votre compte.` };
}

export async function signIn(_: AccountState, f: FormData): Promise<AccountState> {
  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: String(f.get("email") ?? "").trim(), password: String(f.get("password") ?? "") });
  if (error) return { error: error.code === "email_not_confirmed" ? "Confirmez d'abord votre adresse avec le lien reçu par e-mail." : "E-mail ou mot de passe incorrect." };
  const { data: c } = await supabase.from("customers").select("first_name").eq("id", data.user.id).maybeSingle();
  await setFlash(c ? `Bonjour ${c.first_name}, vous êtes connecté.` : "Vous êtes connecté.");
  const next = String(f.get("next") ?? "");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/mon-compte");
}

async function currentUser() {
  const supabase = await sessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/mon-compte/connexion");
  return { supabase, user };
}

export async function updateProfile(_: AccountState, f: FormData): Promise<AccountState> {
  const { supabase, user } = await currentUser();
  const { profile, fields } = readProfile(f);
  if (Object.keys(fields).length) return { error: "Merci de corriger les champs indiqués.", fields };
  const { error } = await supabase.from("customers").update({ ...profile, updated_at: new Date().toISOString() }).eq("id", user.id);
  return error ? { error: "Enregistrement impossible. Réessayez." } : { ok: "Profil enregistré." };
}

export async function signOut() {
  await (await sessionClient()).auth.signOut();
  await setFlash("Vous êtes déconnecté. À bientôt !");
  redirect("/");
}

/** Droit à l'effacement (RGPD) : supprime le compte et la fiche client ; les messages déjà envoyés restent à l'agence, sans lien vers le compte. */
export async function deleteAccount() {
  const { supabase, user } = await currentUser();
  await supabase.auth.signOut(); // d'abord : efface les cookies de session tant que le compte existe
  await serviceClient().auth.admin.deleteUser(user.id);
  await setFlash("Votre compte et vos données personnelles ont bien été supprimés.");
  redirect("/");
}
