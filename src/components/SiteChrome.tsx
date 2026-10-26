import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { getSettings } from "@/lib/data";
import { IS_DEMO, telHref } from "@/lib/format";
import { REGIONS } from "@/lib/regions";

const NAV = [{ href: "/", label: "Accueil" }, ...CATEGORIES.map((c) => ({ href: `/${c.slug}.htm`, label: c.label })), { href: "/contact.htm", label: "Contact" }];

function PhoneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current">
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
    </svg>
  );
}

export async function Header() {
  const s = await getSettings();
  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
        Aller au contenu
      </a>
      {IS_DEMO && (
        <p className="bg-brown-900 px-4 py-1.5 text-center text-sm text-white">
          Site de démonstration — maquette non officielle de la refonte de la-maison-du-viager.fr
        </p>
      )}
      {s.closures.some((c) => isNowWithin(c.from, c.to)) && (
        <p className="bg-green-50 px-4 py-2 text-center text-sm">
          {s.closures.filter((c) => isNowWithin(c.from, c.to)).map((c) => `Fermeture exceptionnelle : ${c.label} (du ${frDate(c.from)} au ${frDate(c.to)})`).join(" · ")}
        </p>
      )}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <Link href="/" className="shrink-0">
            <Image src="/logo-maison-du-viager.png" alt="La Maison du Viager — accueil" width={241} height={142} priority className="h-14 w-auto lg:h-16" />
          </Link>
          <nav aria-label="Navigation principale" className="hidden xl:block">
            <ul className="flex gap-1 text-[0.9rem] font-medium">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="whitespace-nowrap rounded-md px-2.5 py-2 hover:bg-green-50 hover:text-green-800">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            {s.phone && (
              <a href={telHref(s.phone)} className="btn btn-brown whitespace-nowrap">
                <PhoneIcon />
                <span className="sr-only sm:not-sr-only">{s.phone}</span>
                <span className="sm:hidden">Appeler</span>
              </a>
            )}
            <details className="group xl:hidden">
              <summary className="btn btn-outline cursor-pointer list-none" aria-label="Menu">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 stroke-current" fill="none" strokeWidth="2">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </summary>
              <nav aria-label="Navigation mobile" className="absolute inset-x-0 top-full border-b border-gray-100 bg-white shadow-lg">
                <ul className="mx-auto max-w-6xl px-4 py-2">
                  {[...NAV, { href: "/vendre-en-viager.htm", label: "Vendre en viager" }].map((n) => (
                    <li key={n.href}>
                      <Link href={n.href} className="block rounded-md px-3 py-3 text-lg hover:bg-green-50">
                        {n.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}

export async function Footer() {
  const s = await getSettings();
  const days = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  return (
    <footer className="mt-16 bg-brown-800 text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-xl font-semibold">La Maison du Viager</p>
          <address className="mt-3 not-italic">
            {s.address}
            <br />
            {s.postal_code} {s.city}
            {s.phone && (
              <>
                <br />
                <a href={telHref(s.phone)} className="underline">
                  {s.phone}
                </a>
              </>
            )}
            {s.email && (
              <>
                <br />
                <a href={`mailto:${s.email}`} className="underline">
                  {s.email}
                </a>
              </>
            )}
          </address>
          {s.opening_hours.length > 0 && (
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 text-sm">
              {s.opening_hours.map((h, i) => (
                <div key={i} className="contents">
                  <dt>{days[h.day % 7]}</dt>
                  <dd>
                    {h.open} – {h.close}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {Object.entries(s.socials).filter(([, url]) => url).length > 0 && (
            <ul className="mt-4 flex gap-3">
              {Object.entries(s.socials)
                .filter(([, url]) => url)
                .map(([name, url]) => (
                  <li key={name}>
                    <a href={url} className="capitalize underline" rel="noopener noreferrer" target="_blank">
                      {name}
                    </a>
                  </li>
                ))}
            </ul>
          )}
        </div>
        <nav aria-label="Annonces">
          <p className="font-semibold">Annonces</p>
          <ul className="mt-3 space-y-1.5">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/vendre-en-viager.htm" className="hover:underline">
                Vendre en viager
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Recherche par région" className="lg:col-span-1">
          <p className="font-semibold">Recherche par région</p>
          <ul className="mt-3 columns-2 gap-4 text-sm lg:columns-1">
            {REGIONS.map((r) => (
              <li key={r.slug} className="mb-1">
                <Link href={`/recherche/${r.slug}/viager.htm`} className="hover:underline">
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Informations">
          <p className="font-semibold">Informations</p>
          <ul className="mt-3 space-y-1.5">
            <li><Link href="/liens-du-net.htm" className="hover:underline">Liens du net</Link></li>
            <li><Link href="/mentions-legales.htm" className="hover:underline">Mentions légales</Link></li>
            <li><Link href="/politique-de-confidentialite.htm" className="hover:underline">Politique de confidentialité</Link></li>
            <li><Link href="/honoraires.htm" className="hover:underline">Barème des honoraires</Link></li>
            {s.ga_id && (
              <li>
                <a href="#cookies" className="hover:underline">Gérer les cookies</a>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <p className="border-t border-white/20 py-4 text-center text-sm">© {new Date().getFullYear()} La Maison du Viager — BM FINANCE</p>
    </footer>
  );
}

export async function MobileCallBar() {
  const s = await getSettings();
  if (!s.phone) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-gray-100 bg-white p-2 sm:hidden">
      <a href={telHref(s.phone)} className="btn btn-brown flex-1">
        <PhoneIcon /> Appeler
      </a>
      <Link href="/contact.htm" className="btn btn-primary flex-1">
        Écrire
      </Link>
    </div>
  );
}

function isNowWithin(from: string, to: string) {
  const today = new Date().toISOString().slice(0, 10);
  return from <= today && today <= to;
}
const frDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR");
