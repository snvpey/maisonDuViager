// Démo : remplace tous les numéros de téléphone (réglages + descriptions d'annonces) par 88 88 88 88 88.
//   node --env-file=.env.local scripts/mask-phones.mjs
// À relancer après un nouvel import d'annonces.
import { createClient } from "@supabase/supabase-js";

const FAKE = "88 88 88 88 88";
// Numéros français : 0X XX XX XX XX ou +33 X XX XX XX XX, séparés par espaces, points ou tirets (ou collés).
const PHONE = /(?:\+33[\s.-]?|\b0)[1-9](?:[\s.-]?\d{2}){4}\b/g;

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const { error: e1 } = await sb.from("settings").update({ phone: FAKE }).eq("id", 1);
if (e1) throw e1;

const { data, error } = await sb.from("listings").select("id, description").range(0, 9999);
if (error) throw error;
let changed = 0;
for (const l of data) {
  const masked = l.description.replace(PHONE, FAKE);
  if (masked === l.description) continue;
  const { error: e2 } = await sb.from("listings").update({ description: masked }).eq("id", l.id);
  if (e2) throw e2;
  changed++;
}
console.log(`Téléphone des réglages remplacé ; ${changed} description(s) d'annonce modifiée(s).`);
