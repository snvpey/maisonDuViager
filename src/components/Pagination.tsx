import Link from "next/link";

/** Pagination « Début / Précédente / numéros / Suivante / Fin » du site d'origine. */
export function Pagination({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages <= 1) return null;
  const nums = [...new Set([1, 2, 3, page - 1, page, page + 1, pages - 2, pages - 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const item = "flex min-h-11 min-w-11 items-center justify-center rounded-md px-3";
  return (
    <nav aria-label="Pagination" className="mt-10">
      <p className="mb-3 text-center text-sm text-brown-600">
        Page {page}/{pages}
      </p>
      <ul className="flex flex-wrap items-center justify-center gap-1">
        {page > 1 && (
          <>
            <li><Link className={item + " hover:bg-green-50"} href={href(1)}>Début</Link></li>
            <li><Link className={item + " hover:bg-green-50"} href={href(page - 1)} rel="prev">Précédente</Link></li>
          </>
        )}
        {nums.map((n, i) => (
          <li key={n} className="flex items-center">
            {i > 0 && n - nums[i - 1] > 1 && <span className="px-1" aria-hidden="true">…</span>}
            {n === page ? (
              <span aria-current="page" className={item + " bg-brown-800 font-semibold text-white"}>{n}</span>
            ) : (
              <Link className={item + " hover:bg-green-50"} href={href(n)}>{n}</Link>
            )}
          </li>
        ))}
        {page < pages && (
          <>
            <li><Link className={item + " hover:bg-green-50"} href={href(page + 1)} rel="next">Suivante</Link></li>
            <li><Link className={item + " hover:bg-green-50"} href={href(pages)}>Fin</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
}
