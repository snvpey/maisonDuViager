import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { Footer, Header } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="contenu" className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-4xl font-semibold">Page introuvable</h1>
        <p className="mt-4 text-lg">Cette page n&apos;existe pas ou l&apos;annonce a été vendue. Voici nos annonces en cours :</p>
        <ul className="mt-6 flex flex-wrap gap-3">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={`/${c.slug}.htm`} className="btn btn-outline">{c.label}</Link>
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <Link href="/" className="btn btn-primary">Retour à l&apos;accueil</Link>
        </p>
      </main>
      <Footer />
    </>
  );
}
