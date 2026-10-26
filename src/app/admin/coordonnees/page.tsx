import { AdminForm } from "@/components/admin/AdminForm";
import { ClosuresField } from "@/components/admin/ClosuresField";
import { requireStaff } from "@/lib/admin";
import type { Settings } from "@/lib/data";
import { saveSettings } from "./actions";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export default async function AdminSettings() {
  const { supabase } = await requireStaff("admin");
  const { data } = await supabase.from("settings").select("*").eq("id", 1).single();
  const s = data as Settings;
  const field = (name: keyof Settings, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={name} className="mb-1 block font-semibold">{label}</label>
      <input id={name} name={name} defaultValue={String(s[name] ?? "")} className="field" {...props} />
    </div>
  );
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold">Coordonnées et horaires</h1>
      <AdminForm action={saveSettings} className="mt-6 space-y-6">
        <section className="grid gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2">
          <h2 className="text-xl font-semibold sm:col-span-2">Coordonnées</h2>
          {field("phone", "Téléphone affiché", { type: "tel" })}
          {field("email", "E-mail de contact", { type: "email" })}
          <div className="sm:col-span-2">{field("address", "Adresse")}</div>
          {field("postal_code", "Code postal")}
          {field("city", "Ville")}
          <div className="sm:col-span-2">{field("estimation_url", "Lien de prise de rendez-vous ou d'estimation (facultatif)", { placeholder: "https://calendly.com/… ou /vendre-en-viager.htm" })}</div>
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold">Horaires d&apos;ouverture</h2>
          <p className="text-sm text-brown-600">Cochez les jours d&apos;ouverture. Laissez tout décoché pour ne pas afficher d&apos;horaires.</p>
          <div className="mt-3 space-y-2">
            {DAYS.map((d, i) => {
              const day = (i + 1) % 7;
              const h = s.opening_hours.find((o) => o.day === day);
              return (
                <fieldset key={d} className="grid grid-cols-[8rem_1fr_1fr] items-center gap-3">
                  <legend className="sr-only">{d}</legend>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name={`open_day_${i + 1}`} defaultChecked={!!h} className="size-5" /> {d}
                  </label>
                  <label className="text-sm">
                    <span className="sr-only">{d} ouverture</span>
                    <input type="time" name={`open_${i + 1}`} defaultValue={h?.open ?? "09:00"} className="field" />
                  </label>
                  <label className="text-sm">
                    <span className="sr-only">{d} fermeture</span>
                    <input type="time" name={`close_${i + 1}`} defaultValue={h?.close ?? "18:00"} className="field" />
                  </label>
                </fieldset>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold">Fermetures exceptionnelles</h2>
          <p className="text-sm text-brown-600">Un bandeau s&apos;affiche sur tout le site pendant la période.</p>
          <ClosuresField initial={s.closures} />
        </section>

        <section className="grid gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2">
          <h2 className="text-xl font-semibold sm:col-span-2">Réseaux sociaux</h2>
          {(["facebook", "instagram", "linkedin", "youtube"] as const).map((n) => (
            <div key={n}>
              <label htmlFor={`social_${n}`} className="mb-1 block font-semibold capitalize">{n}</label>
              <input id={`social_${n}`} name={`social_${n}`} type="url" defaultValue={s.socials[n] ?? ""} placeholder="https://" className="field" />
            </div>
          ))}
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold">Mesure d&apos;audience</h2>
          {field("ga_id", "Identifiant Google Analytics 4 (facultatif)", { placeholder: "G-XXXXXXXXXX" })}
          <p className="mt-1 text-sm text-brown-600">Si renseigné, un bandeau cookies demande l&apos;accord des visiteurs avant toute mesure.</p>
        </section>

        <div className="sticky bottom-0 rounded-xl bg-white p-4 shadow-lg">
          <button className="btn btn-brown">Enregistrer et mettre en ligne</button>
        </div>
      </AdminForm>
    </div>
  );
}
