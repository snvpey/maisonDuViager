"use server";

import { requireStaff, revalidateSite, str, type ActionState } from "@/lib/admin";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SOCIALS = ["facebook", "instagram", "linkedin", "youtube"] as const;

export async function saveSettings(_: ActionState, f: FormData): Promise<ActionState> {
  const { supabase } = await requireStaff("admin");

  const opening_hours = [];
  for (let day = 1; day <= 7; day++) {
    if (f.get(`open_day_${day}`) !== "on") continue;
    const open = str(f, `open_${day}`);
    const close = str(f, `close_${day}`);
    if (!TIME.test(open) || !TIME.test(close) || open >= close) return { error: `Horaires du ${DAYS[day - 1]} invalides : indiquez une ouverture avant la fermeture (ex. 09:00 et 18:00).` };
    opening_hours.push({ day: day % 7, open, close });
  }

  const closures = [];
  const froms = f.getAll("closure_from").map(String);
  const tos = f.getAll("closure_to").map(String);
  const labels = f.getAll("closure_label").map(String);
  for (let i = 0; i < froms.length; i++) {
    if (!froms[i] && !tos[i] && !labels[i]) continue;
    if (!DATE.test(froms[i]) || !DATE.test(tos[i]) || froms[i] > tos[i]) return { error: `Fermeture exceptionnelle n°${i + 1} : dates invalides (la date de début doit précéder la date de fin).` };
    closures.push({ from: froms[i], to: tos[i], label: labels[i].trim() || "Fermeture exceptionnelle" });
  }

  const socials: Record<string, string> = {};
  for (const s of SOCIALS) {
    const url = str(f, `social_${s}`);
    if (url && !/^https:\/\//.test(url)) return { error: `Le lien ${s} doit commencer par https://` };
    if (url) socials[s] = url;
  }

  const email = str(f, "email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Adresse e-mail invalide." };
  const ga_id = str(f, "ga_id").toUpperCase();
  if (ga_id && !/^G-[A-Z0-9]+$/.test(ga_id)) return { error: "L'identifiant Google Analytics doit ressembler à G-XXXXXXXXXX." };
  const estimation_url = str(f, "estimation_url");
  if (estimation_url && !/^(\/|https:\/\/)/.test(estimation_url)) return { error: "Le lien de prise de rendez-vous doit commencer par / ou https://" };

  const { error } = await supabase
    .from("settings")
    .update({
      phone: str(f, "phone"),
      email,
      address: str(f, "address"),
      postal_code: str(f, "postal_code"),
      city: str(f, "city"),
      opening_hours,
      closures,
      socials,
      estimation_url,
      ga_id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  if (error) return { error: `Enregistrement impossible : ${error.message}` };
  revalidateSite();
  return { ok: "Coordonnées enregistrées et mises en ligne." };
}

const DAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
