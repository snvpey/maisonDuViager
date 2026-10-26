import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { sessionClient } from "@/lib/supabase/server";

// Lien de confirmation d'inscription. Deux formats acceptés :
//  - ?code=…              (modèle d'e-mail Supabase par défaut, même navigateur que l'inscription)
//  - ?token_hash=…&type=… (modèle recommandé, fonctionne depuis n'importe quel appareil ; voir README)
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const next = p.get("next")?.startsWith("/") && !p.get("next")!.startsWith("//") ? p.get("next")! : "/mon-compte";
  const supabase = await sessionClient();
  const code = p.get("code");
  const tokenHash = p.get("token_hash");
  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash
      ? await supabase.auth.verifyOtp({ type: (p.get("type") ?? "email") as EmailOtpType, token_hash: tokenHash })
      : { error: new Error("lien incomplet") };
  if (error) redirect("/mon-compte/connexion?erreur=lien");
  redirect(`${next}${next.includes("?") ? "&" : "?"}bienvenue=1`);
}
