import { CookieConsent } from "@/components/CookieConsent";
import { Footer, Header, MobileCallBar } from "@/components/SiteChrome";
import { Toaster } from "@/components/Toaster";
import { draftMode } from "next/headers";
import { getSettings } from "@/lib/data";
import { SITE_URL, telHref } from "@/lib/format";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "La Maison du Viager",
    url: SITE_URL,
    logo: `${SITE_URL}/logo-maison-du-viager.png`,
    image: `${SITE_URL}/logo-maison-du-viager.png`,
    telephone: s.phone ? telHref(s.phone).slice(4) : undefined,
    email: s.email || undefined,
    address: { "@type": "PostalAddress", streetAddress: s.address, postalCode: s.postal_code, addressLocality: s.city, addressCountry: "FR" },
    areaServed: "FR",
    sameAs: Object.values(s.socials).filter(Boolean),
    openingHoursSpecification: s.opening_hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][h.day % 7],
      opens: h.open,
      closes: h.close,
    })),
  };
  const preview = (await draftMode()).isEnabled;
  return (
    <>
      {preview && (
        <p className="sticky top-0 z-50 bg-red-600 px-4 py-2 text-center font-semibold text-white">
          Mode aperçu : vous voyez les brouillons non publiés.{" "}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- route API : navigation complète voulue */}
          <a href="/api/preview?off=1&path=/admin" className="underline">Quitter l&apos;aperçu</a>
        </p>
      )}
      <Header />
      <main id="contenu" className="pb-20 sm:pb-0">
        {children}
      </main>
      <Footer />
      <MobileCallBar />
      <Toaster />
      {/^G-[A-Z0-9]+$/.test(s.ga_id) && <CookieConsent gaId={s.ga_id} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
