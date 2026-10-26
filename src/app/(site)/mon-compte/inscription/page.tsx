import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/AccountForms";

export const metadata: Metadata = { title: "Créer un compte | La Maison du Viager", robots: { index: false } };

export default function SignUpPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-4xl font-semibold">Créer un compte</h1>
      <p className="mt-3 text-lg">Enregistrez vos coordonnées et votre recherche une fois pour toutes, puis contactez un conseiller en un clic depuis chaque annonce.</p>
      <p className="mt-2">
        Déjà inscrit ? <Link href="/mon-compte/connexion" className="font-semibold text-green-800 underline">Se connecter</Link>
      </p>
      <div className="mt-8 rounded-xl border border-gray-100 p-5 sm:p-8">
        <SignUpForm />
      </div>
    </div>
  );
}
