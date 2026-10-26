// Crée le premier compte administrateur.
//   node --env-file=.env.local scripts/create-admin.mjs gerant@exemple.fr "mot-de-passe-long"
import { createClient } from "@supabase/supabase-js";

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 12) {
  console.error('Usage : node --env-file=.env.local scripts/create-admin.mjs <email> "<mot de passe de 12 caractères min.>"');
  process.exit(1);
}
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true });
if (error) {
  console.error(`Création impossible : ${error.message}`);
  process.exit(1);
}
const { error: e2 } = await sb.from("profiles").insert({ id: data.user.id, email, role: "admin" });
if (e2) {
  console.error(`Rôle non enregistré : ${e2.message}`);
  process.exit(1);
}
console.log(`Administrateur créé : ${email}`);
