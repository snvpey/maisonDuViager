import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConfirmButton } from "@/components/admin/AdminForm";
import { ProfileForm, type Customer } from "@/components/AccountForms";
import { sessionClient } from "@/lib/supabase/server";
import { deleteAccount, signOut } from "./actions";

export const metadata: Metadata = { title: "Mon compte | La Maison du Viager", robots: { index: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ bienvenue?: string }> }) {
  const supabase = await sessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/mon-compte/connexion");
  const { data: customer } = await supabase.from("customers").select("*").eq("id", user.id).maybeSingle();
  const { bienvenue } = await searchParams;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold">Mon compte</h1>
        <form action={signOut}>
          <button className="btn btn-outline">Se déconnecter</button>
        </form>
      </div>
      <p className="mt-2 text-brown-600">{user.email}</p>
      {bienvenue && <p role="status" className="mt-4 rounded-md bg-green-50 p-3 font-semibold text-green-800">Bienvenue ! Votre compte est créé.</p>}
      {customer ? (
        <div className="mt-8 rounded-xl border border-gray-100 p-5 sm:p-8">
          <ProfileForm customer={customer as Customer} />
        </div>
      ) : (
        <p className="mt-8 rounded-md bg-green-50 p-4">Ce compte n&apos;a pas de profil client (compte de l&apos;équipe).</p>
      )}
      {customer && (
        <section className="mt-12 border-t border-gray-100 pt-6">
          <h2 className="text-xl font-semibold">Supprimer mon compte</h2>
          <p className="mt-2">Votre compte et votre profil seront effacés définitivement. Les messages déjà envoyés restent chez l&apos;agence pour le suivi de votre demande.</p>
          <form action={deleteAccount} className="mt-3">
            <ConfirmButton message="Supprimer définitivement votre compte et votre profil ?">Supprimer mon compte</ConfirmButton>
          </form>
        </section>
      )}
    </div>
  );
}
