import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { setFlash } from "@/lib/flash";
import { sessionClient } from "@/lib/supabase/server";

// Lien de confirmation d'inscription. Deux formats acceptés :
//  - ?code=…              (modèle d'e-mail Supabase par défaut)
//  - ?token_hash=…&type=… (modèle recommandé, voir README)
// Avec ?code=, Supabase a DÉJÀ confirmé l'adresse avant de rediriger ici. Si la session ne peut pas être ouverte
// (lien ouvert dans un autre navigateur ou appareil que celui de l'inscription), le compte est quand même actif.
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const next = p.get("next")?.startsWith("/") && !p.get("next")!.startsWith("//") ? p.get("next")! : "/mon-compte";
  if (p.get("error_code") || p.get("error")) redirect("/mon-compte/connexion?erreur=lien"); // lien expiré ou déjà utilisé

  const supabase = await sessionClient();
  const code = p.get("code");
  const tokenHash = p.get("token_hash");
  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash
      ? await supabase.auth.verifyOtp({ type: (p.get("type") ?? "email") as EmailOtpType, token_hash: tokenHash })
      : { error: new Error("lien incomplet") };

  if (!error) {
    await setFlash("Adresse confirmée : bienvenue, votre compte est actif !");
    redirect(next);
  }
  if (code) {
    await setFlash("Adresse confirmée. Connectez-vous pour accéder à votre compte.");
    redirect("/mon-compte/connexion?confirme=1");
  }
  redirect("/mon-compte/connexion?erreur=lien");
}
