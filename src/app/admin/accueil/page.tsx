import { AdminForm, ConfirmButton } from "@/components/admin/AdminForm";
import { FormattingHelp } from "@/components/admin/FormattingHelp";
import { ImageField } from "@/components/admin/ImageField";
import { requireStaff } from "@/lib/admin";
import type { Section } from "@/lib/data";
import { addSection, deleteSection, moveSection, saveSection } from "./actions";

const KIND_LABELS: Record<Section["kind"], string> = {
  hero: "Bandeau principal (titre, recherche, bouton)",
  listings: "Dernières annonces",
  categories: "Liens vers les types de viager",
  sell: "Encart « Vendre en viager »",
  regions: "Carte de France et régions",
  text: "Texte libre",
};

export default async function AdminHome() {
  const { supabase } = await requireStaff();
  const { data } = await supabase.from("home_sections").select("*").order("position");
  const sections = (data ?? []) as (Section & { draft: Partial<Section> | null })[];
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold">Page d&apos;accueil</h1>
      <p className="mt-2 text-brown-600">
        Les sections s&apos;affichent dans cet ordre. Le grand titre (H1) et le référencement de l&apos;accueil se modifient dans « Pages et SEO ».
      </p>
      <ol className="mt-6 space-y-6">
        {sections.map((raw, i) => {
          const s = { ...raw, ...(raw.draft ?? {}) };
          return (
            <li key={s.id} className="rounded-xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">
                  {i + 1}. {KIND_LABELS[s.kind]}
                  {raw.draft && <span className="ml-2 rounded bg-green-300 px-2 text-sm">Brouillon</span>}
                  {!s.visible && <span className="ml-2 rounded bg-gray-100 px-2 text-sm">Masquée</span>}
                </h2>
                <div className="flex gap-2">
                  <form action={moveSection}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="dir" value="-1" />
                    <button disabled={i === 0} className="btn btn-outline min-w-11 px-2" aria-label="Monter la section">↑</button>
                  </form>
                  <form action={moveSection}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="dir" value="1" />
                    <button disabled={i === sections.length - 1} className="btn btn-outline min-w-11 px-2" aria-label="Descendre la section">↓</button>
                  </form>
                </div>
              </div>
              <AdminForm action={saveSection} className="mt-4 space-y-4">
                <input type="hidden" name="id" value={s.id} />
                <div>
                  <label htmlFor={`title-${s.id}`} className="mb-1 block font-semibold">Titre</label>
                  <input id={`title-${s.id}`} name="title" defaultValue={s.title} className="field" />
                </div>
                <div>
                  <label htmlFor={`body-${s.id}`} className="mb-1 block font-semibold">Texte</label>
                  <textarea id={`body-${s.id}`} name="body" rows={4} defaultValue={s.body} className="field" />
                  <FormattingHelp />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`cta_label-${s.id}`} className="mb-1 block font-semibold">Texte du bouton</label>
                    <input id={`cta_label-${s.id}`} name="cta_label" defaultValue={s.cta_label} className="field" />
                  </div>
                  <div>
                    <label htmlFor={`cta_url-${s.id}`} className="mb-1 block font-semibold">Lien du bouton</label>
                    <input id={`cta_url-${s.id}`} name="cta_url" defaultValue={s.cta_url} placeholder="/contact.htm" className="field" />
                  </div>
                </div>
                {(s.kind === "hero" || s.kind === "sell" || s.kind === "text") && (
                  <ImageField name="image_path" initial={s.image_path} label={s.kind === "hero" ? "Image de fond (sinon : photo de la 1re annonce à la une)" : "Image"} />
                )}
                <label className="flex items-center gap-3">
                  <input type="checkbox" name="visible" defaultChecked={s.visible} className="size-5" /> Afficher cette section
                </label>
                <div className="flex flex-wrap gap-3">
                  <button name="intent" value="draft" className="btn btn-outline">Enregistrer le brouillon</button>
                  <button name="intent" value="preview" className="btn btn-outline">Aperçu</button>
                  <button name="intent" value="publish" className="btn btn-brown">Publier</button>
                </div>
              </AdminForm>
              <form action={deleteSection} className="mt-3 text-right">
                <input type="hidden" name="id" value={s.id} />
                <ConfirmButton message="Supprimer cette section de la page d'accueil ?" className="text-sm text-red-600 underline">
                  Supprimer la section
                </ConfirmButton>
              </form>
            </li>
          );
        })}
      </ol>
      <form action={addSection} className="mt-8 flex flex-wrap items-end gap-3 rounded-xl bg-white p-5 shadow-sm">
        <div className="flex-1">
          <label htmlFor="kind" className="mb-1 block font-semibold">Ajouter une section</label>
          <select id="kind" name="kind" className="field">
            {Object.entries(KIND_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </div>
        <button className="btn btn-primary">Ajouter</button>
      </form>
    </div>
  );
}
