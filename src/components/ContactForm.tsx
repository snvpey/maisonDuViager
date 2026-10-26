"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { sendMessage, type FormState } from "@/app/actions";

type Props = { listingId?: number; defaultSubject?: string; subjects?: string[]; withPostalCode?: boolean };

export function ContactForm({ listingId, defaultSubject = "", subjects, withPostalCode = false }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, {});
  const id = useId();

  if (state.ok)
    return (
      <p role="status" className="rounded-lg bg-green-50 p-5 font-semibold text-green-800">
        Merci, votre message a bien été envoyé. Un conseiller vous répond rapidement.
      </p>
    );

  const err = (k: string) =>
    state.fields?.[k] && (
      <p id={id + k + "-err"} className="mt-1 text-sm font-semibold text-red-600">
        {state.fields[k]}
      </p>
    );
  const a11y = (k: string) => ({ id: id + k, name: k, defaultValue: state.values?.[k], "aria-invalid": !!state.fields?.[k] || undefined, "aria-describedby": state.fields?.[k] ? id + k + "-err" : undefined });

  return (
    <form action={action} noValidate className="grid gap-4 sm:grid-cols-2">
      {state.error && (
        <p role="alert" className="rounded-md border border-red-600 p-3 text-red-600 sm:col-span-2">
          {state.error}
        </p>
      )}
      {listingId && <input type="hidden" name="listing_id" value={listingId} />}
      <div>
        <label htmlFor={id + "name"} className="mb-1 block font-semibold">Nom *</label>
        <input {...a11y("name")} required autoComplete="name" className="field" />
        {err("name")}
      </div>
      <div>
        <label htmlFor={id + "email"} className="mb-1 block font-semibold">E-mail *</label>
        <input {...a11y("email")} type="email" required autoComplete="email" className="field" />
        {err("email")}
      </div>
      <div>
        <label htmlFor={id + "phone"} className="mb-1 block font-semibold">Téléphone</label>
        <input {...a11y("phone")} type="tel" autoComplete="tel" className="field" />
        {err("phone")}
      </div>
      {withPostalCode ? (
        <div>
          <label htmlFor={id + "postal_code"} className="mb-1 block font-semibold">Code postal</label>
          <input {...a11y("postal_code")} inputMode="numeric" autoComplete="postal-code" className="field" />
          {err("postal_code")}
        </div>
      ) : (
        <div />
      )}
      <div className="sm:col-span-2">
        <label htmlFor={id + "subject"} className="mb-1 block font-semibold">Objet</label>
        {subjects ? (
          <select {...a11y("subject")} defaultValue={state.values?.subject ?? defaultSubject} className="field">
            {subjects.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        ) : (
          <input {...a11y("subject")} defaultValue={state.values?.subject ?? defaultSubject} className="field" />
        )}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={id + "message"} className="mb-1 block font-semibold">Message *</label>
        <textarea {...a11y("message")} required rows={5} className="field" />
        {err("message")}
      </div>
      {/* Pot de miel anti-spam, invisible pour les humains */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Site web <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="sm:col-span-2">
        <button disabled={pending} className="btn btn-primary w-full sm:w-auto">
          {pending ? "Envoi…" : "Envoyer le message"}
        </button>
        <p className="mt-2 text-sm text-brown-600">
          * Champs obligatoires. Vos données servent uniquement à répondre à votre demande (
          <Link href="/politique-de-confidentialite.htm" className="underline">
            confidentialité
          </Link>
          ).
        </p>
      </div>
    </form>
  );
}
