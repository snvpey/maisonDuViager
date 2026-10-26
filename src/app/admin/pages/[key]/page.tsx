import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin/AdminForm";
import { FormattingHelp } from "@/components/admin/FormattingHelp";
import { requireStaff } from "@/lib/admin";
import { discardDraft, savePage } from "../actions";

export default async function EditPage({ params }: { params: Promise<{ key: string }> }) {
  const { supabase } = await requireStaff();
  const { key } = await params;
  const { data: page } = await supabase.from("pages").select("*").eq("key", key).maybeSingle();
  if (!page) notFound();
  const v = { ...page, ...(page.draft ?? {}) };
  return (
    <div className="max-w-3xl">
      <p><Link href="/admin/pages" className="text-green-800 underline">← Toutes les pages</Link></p>
      <h1 className="mt-2 text-3xl font-semibold">{page.label}</h1>
      <p className="text-brown-600">
        Adresse : <a href={page.path} target="_blank" className="underline">{page.path} ↗</a>
      </p>
      {page.draft && (
        <form action={discardDraft} className="mt-4 flex flex-wrap items-center gap-3 rounded-md bg-green-50 p-3">
          <span>Un brouillon non publié est en cours (affiché ci-dessous).</span>
          <input type="hidden" name="key" value={key} />
          <button className="text-green-800 underline">Abandonner le brouillon</button>
        </form>
      )}
      <AdminForm action={savePage} className="mt-6 space-y-5 rounded-xl bg-white p-5 shadow-sm">
        <input type="hidden" name="key" value={key} />
        <div>
          <label htmlFor="h1" className="mb-1 block font-semibold">Titre de la page (H1) *</label>
          <input id="h1" name="h1" defaultValue={v.h1} required className="field" />
        </div>
        {key !== "home" && (
          <div>
            <label htmlFor="body" className="mb-1 block font-semibold">Texte de la page</label>
            <textarea id="body" name="body" rows={14} defaultValue={v.body} className="field font-mono text-sm" />
            <FormattingHelp />
          </div>
        )}
        {key === "home" && <input type="hidden" name="body" value={v.body} />}
        <fieldset className="space-y-4 rounded-lg border border-gray-100 p-4">
          <legend className="px-1 font-semibold">Référencement Google (SEO)</legend>
          <div>
            <label htmlFor="meta_title" className="mb-1 block font-semibold">Titre SEO * <span className="font-normal text-brown-600">(50 à 60 caractères)</span></label>
            <input id="meta_title" name="meta_title" defaultValue={v.meta_title} maxLength={70} required className="field" />
          </div>
          <div>
            <label htmlFor="meta_description" className="mb-1 block font-semibold">Description SEO <span className="font-normal text-brown-600">(150 à 160 caractères)</span></label>
            <textarea id="meta_description" name="meta_description" rows={3} maxLength={170} defaultValue={v.meta_description} className="field" />
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-3">
          <button name="intent" value="draft" className="btn btn-outline">Enregistrer le brouillon</button>
          <button name="intent" value="preview" className="btn btn-outline">Aperçu</button>
          <button name="intent" value="publish" className="btn btn-brown">Publier</button>
        </div>
      </AdminForm>
    </div>
  );
}
