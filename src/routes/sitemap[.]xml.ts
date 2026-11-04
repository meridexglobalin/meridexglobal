import { createFileRoute } from "@tanstack/react-router";

const STATIC_PATHS = [
  "/",
  "/about",
  "/products",
  "/process",
  "/quality",
  "/faq",
  "/contact",
  "/quote",
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { createPublicClient } = await import("@/lib/public-client.server");
        const sb = createPublicClient();
        const [{ data: products }, { data: seo }, { data: pages }, { data: settings }] =
          await Promise.all([
            sb.from("products").select("slug,updated_at"),
            sb.from("seo_metadata").select("path,in_sitemap,noindex"),
            sb.from("pages").select("slug,updated_at").in("slug", ["privacy-policy", "terms"]),
            sb.from("site_settings").select("value").eq("key", "seo").maybeSingle(),
          ]);
        const base = (
          (settings?.value as { site_url?: string } | null)?.site_url || "https://meridexglobal.in"
        ).replace(/\/$/, "");
        const excluded = new Set(
          (seo ?? []).filter((s) => !s.in_sitemap || s.noindex).map((s) => s.path),
        );
        const urls: { loc: string; lastmod?: string }[] = [];
        for (const p of STATIC_PATHS)
          if (!excluded.has(p)) urls.push({ loc: base + (p === "/" ? "/" : p) });
        for (const p of pages ?? []) {
          const path = `/${p.slug}`;
          if (!excluded.has(path)) urls.push({ loc: base + path, lastmod: p.updated_at });
        }
        for (const p of products ?? []) {
          const path = `/products/${p.slug}`;
          if (!excluded.has(path)) urls.push({ loc: base + path, lastmod: p.updated_at });
        }
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map(
            (u) =>
              `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ""}</url>`,
          )
          .join("\n")}\n</urlset>`;
        return new Response(xml, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
