import type { MetadataRoute } from "next";
import { IS_DEMO, SITE_URL } from "@/lib/format";

// Robots bloqués par le site d'origine, conservés.
const BLOCKED = ["SemrushBot", "SemrushBot-SA", "AhrefsBot", "MJ12bot", "DotBot", "dotbot", "BLEXBot", "SeznamBot", "Seobility", "MauiBot", "SEOkicks", "BUbiNG", "Barkrowler", "YisouSpider", "ZoominfoBot", "Datanyze", "sqlmap", "Zgrab"];

export default function robots(): MetadataRoute.Robots {
  if (IS_DEMO) return { rules: { userAgent: "*", disallow: "/" } }; // démo : jamais indexée
  return {
    rules: [{ userAgent: "*", disallow: ["/admin", "/api"] }, ...BLOCKED.map((userAgent) => ({ userAgent, disallow: "/" }))],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
