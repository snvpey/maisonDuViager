"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { sessionClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/service";

export type FormState = { ok?: boolean; error?: string; fields?: Record<string, string>; values?: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_PER_10_MIN = 5;

/** Formulaires de contact (général, vendre, fiche annonce). Validation serveur + pot de miel + limite par IP. */
export async function sendMessage(_: FormState, f: FormData): Promise<FormState> {
  const v = (k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
  const data = {
    name: v("name", 120),
    email: v("email", 200),
    phone: v("phone", 30),
    postal_code: v("postal_code", 10),
    subject: v("subject", 200),
    message: v("message", 5000),
    listing_id: Number(f.get("listing_id")) || null,
  };
  const values = { name: data.name, email: data.email, phone: data.phone, postal_code: data.postal_code, subject: data.subject, message: data.message };
  const fields: Record<string, string> = {};
  if (data.name.length < 2) fields.name = "Indiquez votre nom.";
  if (!EMAIL.test(data.email)) fields.email = "Indiquez une adresse e-mail valide, par exemple nom@exemple.fr.";
  if (data.phone && !/^[+\d][\d .-]{7,}$/.test(data.phone)) fields.phone = "Numéro de téléphone invalide.";
  if (data.postal_code && !/^\d{5}$/.test(data.postal_code)) fields.postal_code = "Le code postal doit contenir 5 chiffres.";
  if (data.message.length < 10) fields.message = "Votre message doit faire au moins 10 caractères.";
  if (Object.keys(fields).length) return { error: "Merci de corriger les champs indiqués.", fields, values };

  // Pot de miel : champ invisible rempli = robot. On répond « envoyé » sans rien enregistrer.
  if (v("website", 200)) return { ok: true };

  const error = await store(data);
  return error ? { error, values } : { ok: true };
}

type NewMessage = { name: string; email: string; phone: string; postal_code: string; subject: string; message: string; listing_id: number | null; customer_id?: string };

/** Message envoyé « avec mon compte » depuis une fiche : coordonnées reprises du profil client. */
export async function sendWithAccount(listingId: number, text: string): Promise<{ ok?: boolean; error?: string }> {
  const supabase = await sessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Votre session a expiré : reconnectez-vous." };
  const { data: c } = await supabase.from("customers").select("*").eq("id", user.id).maybeSingle();
  if (!c) return { error: "Aucun profil client n'est associé à ce compte." };
  const message = text.trim().slice(0, 5000);
  if (message.length < 10) return { error: "Votre message doit faire au moins 10 caractères." };
  const { data: listing } = await supabase.from("listings").select("id, ref, label, city").eq("id", listingId).maybeSingle();
  if (!listing) return { error: "Annonce introuvable." };
  const error = await store({
    name: `${c.first_name} ${c.last_name}`,
    email: c.email,
    phone: c.phone,
    postal_code: c.postal_code,
    subject: `Annonce réf. ${listing.ref} — ${listing.label} ${listing.city} (client inscrit)`,
    message,
    listing_id: listing.id,
    customer_id: c.id,
  });
  return error ? { error } : { ok: true };
}

/** Limite par IP (5 messages / 10 min), enregistrement avec la clé service, e-mail à l'agence. Renvoie un message d'erreur ou null. */
async function store(data: NewMessage): Promise<string | null> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "inconnue";
  const ip_hash = createHash("sha256").update(ip + (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "")).digest("hex").slice(0, 32);
  const db = serviceClient();
  const since = new Date(Date.now() - 10 * 60_000).toISOString();
  const { count } = await db.from("messages").select("id", { count: "exact", head: true }).eq("ip_hash", ip_hash).gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_10_MIN) return "Trop de messages envoyés. Réessayez dans quelques minutes ou appelez-nous.";

  const { error } = await db.from("messages").insert({ ...data, ip_hash });
  if (error) {
    console.error("store message", error);
    return "Le message n'a pas pu être envoyé. Réessayez ou appelez-nous.";
  }
  await notify(data).catch((e) => console.error("notify", e));
  return null;
}

/** E-mail à l'agence via Resend, si RESEND_API_KEY et NOTIFY_EMAIL sont définis. Le message reste dans l'admin dans tous les cas. */
async function notify(m: NewMessage) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.NOTIFY_FROM ?? "site@la-maison-du-viager.fr",
      to,
      reply_to: m.email,
      subject: `Nouveau message du site${m.listing_id ? " (annonce)" : ""} : ${m.subject || m.name}`,
      text: `${m.name} <${m.email}> ${m.phone}\n\n${m.message}`,
    }),
  });
}
