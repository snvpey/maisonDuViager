import type { NextConfig } from "next";

const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321");

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // shortcut: photos importées servies depuis l'ancien site ; à retirer après migration vers Supabase Storage.
    remotePatterns: [
      { protocol: "https", hostname: "www.la-maison-du-viager.fr", pathname: "/img/**" },
      { protocol: supabase.protocol.replace(":", "") as "http" | "https", hostname: supabase.hostname, port: supabase.port, pathname: "/storage/v1/object/public/**" },
    ],
  },
  async redirects() {
    return [{ source: "/conditions-generales.htm", destination: "/mentions-legales.htm", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
