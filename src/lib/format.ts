const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const euros = (n: number | null | undefined) => (n == null ? "—" : eur.format(n));

/** Les photos importées sont des URL absolues ; les nouvelles sont des chemins du bucket « photos ». */
export const photoUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/photos/${path}`;

export const listingPath = (l: { slug: string; ref: string }) => `/viager-${l.slug}_${l.ref}.htm`;

export const telHref = (phone: string) => "tel:" + phone.replace(/[^\d+]/g, "").replace(/^0/, "+33");

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
