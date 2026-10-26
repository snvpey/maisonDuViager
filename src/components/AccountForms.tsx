"use client";

import Link from "next/link";
import { useActionState, useId, useTransition } from "react";
import { signIn, signUp, updateProfile, type AccountState } from "@/app/(site)/mon-compte/actions";
import { CATEGORIES } from "@/lib/categories";
import { REGIONS } from "@/lib/regions";

export type Customer = {
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  postal_code: string;
  city: string;
  max_bouquet: number | null;
  max_rente: number | null;
  categories: string[];
  regions: string[];
  default_message: string;
};

/** Envoi sans réinitialiser le formulaire (les saisies restent en cas d'erreur). */
function useAccountAction(action: (s: AccountState, f: FormData) => Promise<AccountState>) {
  const [state, dispatch] = useActionState(action, {});
  const [pending, start] = useTransition();
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    start(() => dispatch(data));
  };
  return { state, pending, onSubmit };
}

function Banner({ state }: { state: AccountState }) {
  if (state.error)
    return (
      <p role="alert" className="rounded-md border-2 border-red-600 p-3 font-semibold text-red-600">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p role="status" className="rounded-md bg-green-50 p-3 font-semibold text-green-800">
        {state.ok}
      </p>
    );
  return null;
}

function Field({ name, label, state, id, ...props }: { name: string; label: string; state: AccountState; id: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const err = state.fields?.[name];
  return (
    <div>
      <label htmlFor={id + name} className="mb-1 block font-semibold">{label}</label>
      <input id={id + name} name={name} className="field" aria-invalid={!!err || undefined} aria-describedby={err ? id + name + "-err" : undefined} {...props} />
      {err && <p id={id + name + "-err"} className="mt-1 text-sm font-semibold text-red-600">{err}</p>}
    </div>
  );
}

function ProfileFields({ c, state, id }: { c?: Partial<Customer>; state: AccountState; id: string }) {
  return (
    <>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-xl font-semibold text-brown-800">Vos coordonnées</legend>
        <Field id={id} state={state} name="first_name" label="Prénom *" defaultValue={c?.first_name} autoComplete="given-name" required />
        <Field id={id} state={state} name="last_name" label="Nom *" defaultValue={c?.last_name} autoComplete="family-name" required />
        <Field id={id} state={state} name="phone" label="Téléphone *" type="tel" defaultValue={c?.phone} autoComplete="tel" required />
        <div />
        <Field id={id} state={state} name="postal_code" label="Code postal *" inputMode="numeric" defaultValue={c?.postal_code} autoComplete="postal-code" required />
        <Field id={id} state={state} name="city" label="Ville *" defaultValue={c?.city} autoComplete="address-level2" required />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-xl font-semibold text-brown-800">Votre recherche (facultatif)</legend>
        <Field id={id} state={state} name="max_bouquet" label="Bouquet maximum (€)" inputMode="numeric" defaultValue={c?.max_bouquet ?? ""} />
        <Field id={id} state={state} name="max_rente" label="Rente mensuelle maximum (€)" inputMode="numeric" defaultValue={c?.max_rente ?? ""} />
        <fieldset className="sm:col-span-2">
          <legend className="mb-1 font-semibold">Types de viager recherchés</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {CATEGORIES.map((cat) => (
              <label key={cat.slug} className="flex min-h-11 items-center gap-2">
                <input type="checkbox" name="categories" value={cat.slug} defaultChecked={c?.categories?.includes(cat.slug)} className="size-5" /> {cat.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1 font-semibold">Régions</legend>
          <div className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
            {REGIONS.map((r) => (
              <label key={r.slug} className="flex min-h-11 items-center gap-2">
                <input type="checkbox" name="regions" value={r.slug} defaultChecked={c?.regions?.includes(r.slug)} className="size-5" /> {r.name}
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>

      <div>
        <label htmlFor={id + "default_message"} className="mb-1 block text-xl font-semibold text-brown-800">Message prédéfini</label>
        <p className="mb-2 text-sm text-brown-600">Envoyé en un clic depuis une annonce avec « Contacter un conseiller › Avec mon compte ».</p>
        <textarea
          id={id + "default_message"}
          name="default_message"
          rows={4}
          defaultValue={c?.default_message}
          placeholder="Bonjour, ce bien m'intéresse. Pouvez-vous me rappeler pour en discuter ?"
          className="field"
          aria-invalid={!!state.fields?.default_message || undefined}
        />
        {state.fields?.default_message && <p className="mt-1 text-sm font-semibold text-red-600">{state.fields.default_message}</p>}
      </div>
    </>
  );
}

export function SignUpForm() {
  const id = useId();
  const { state, pending, onSubmit } = useAccountAction(signUp);
  if (state.ok)
    return (
      <div className="rounded-xl bg-green-50 p-6">
        <p role="status" className="text-lg font-semibold text-green-800">{state.ok}</p>
        <p className="mt-2">Pensez à vérifier vos courriers indésirables.</p>
      </div>
    );
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <Banner state={state} />
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-xl font-semibold text-brown-800">Identifiants</legend>
        <Field id={id} state={state} name="email" label="E-mail *" type="email" autoComplete="email" required />
        <Field id={id} state={state} name="password" label="Mot de passe * (8 caractères minimum)" type="password" autoComplete="new-password" minLength={8} required />
      </fieldset>
      <ProfileFields state={state} id={id} />
      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consent" className="mt-1 size-5" aria-invalid={!!state.fields?.consent || undefined} />
          <span>
            J&apos;accepte que mes données soient utilisées pour gérer mon compte et répondre à mes demandes, conformément à la{" "}
            <Link href="/politique-de-confidentialite.htm" className="underline">politique de confidentialité</Link>. *
          </span>
        </label>
        {state.fields?.consent && <p className="mt-1 text-sm font-semibold text-red-600">{state.fields.consent}</p>}
      </div>
      <button disabled={pending} className="btn btn-brown w-full sm:w-auto">{pending ? "Création…" : "Créer mon compte"}</button>
    </form>
  );
}

export function SignInForm({ next }: { next?: string }) {
  const id = useId();
  const { state, pending, onSubmit } = useAccountAction(signIn);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Banner state={state} />
      {next && <input type="hidden" name="next" value={next} />}
      <Field id={id} state={state} name="email" label="E-mail" type="email" autoComplete="email" required />
      <Field id={id} state={state} name="password" label="Mot de passe" type="password" autoComplete="current-password" required />
      <button disabled={pending} className="btn btn-brown w-full">{pending ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}

export function ProfileForm({ customer }: { customer: Customer }) {
  const id = useId();
  const { state, pending, onSubmit } = useAccountAction(updateProfile);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <Banner state={state} />
      <ProfileFields c={customer} state={state} id={id} />
      <button disabled={pending} className="btn btn-brown">{pending ? "Enregistrement…" : "Enregistrer mon profil"}</button>
    </form>
  );
}
