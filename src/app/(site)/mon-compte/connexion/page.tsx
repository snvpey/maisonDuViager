import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/AccountForms";

export const metadata: Metadata = { title: "Se connecter | La Maison du Viager", robots: { index: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; confirme?: string; erreur?: string }> }) {
  const { next, confirme, erreur } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-4xl font-semibold">Se connecter</h1>
      {confirme && <p role="status" className="mt-4 rounded-md bg-green-50 p-3 font-semibold text-green-800">Adresse e-mail confirmée. Vous pouvez vous connecter.</p>}
      {erreur && <p role="alert" className="mt-4 rounded-md border-2 border-red-600 p-3 font-semibold text-red-600">Le lien de confirmation est invalide ou a expiré. Connectez-vous ou recréez un compte.</p>}
      <div className="mt-6 rounded-xl border border-gray-100 p-5 sm:p-6">
        <SignInForm next={next} />
      </div>
      <p className="mt-6">
        Pas encore de compte ? <Link href="/mon-compte/inscription" className="font-semibold text-green-800 underline">Créer un compte</Link>
      </p>
    </div>
  );
}
