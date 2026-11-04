import type { SiteContent } from "./content.functions";

export const SITE_URL = "https://meridexglobal.in";

interface MetaInput {
  path: string;
  title: string;
  description: string;
  chrome?: SiteContent | undefined;
  image?: string | null | undefined;
  noindex?: boolean | undefined;
}

function absolute(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  return null;
}

/** Builds head() meta for a public route, honouring SEO overrides managed in admin. */
export function buildMeta({ path, title, description, chrome, image, noindex }: MetaInput) {
  const override = chrome?.seo.find((s) => s.path === path);
  const t = override?.title || title;
  const d = override?.description || description;
  const siteUrl = chrome?.settings.seo.site_url || SITE_URL;
  const canonical = override?.canonical_url || `${siteUrl}${path === "/" ? "" : path}`;
  const img =
    absolute(override?.og_image) || absolute(image) || absolute(chrome?.settings.seo.og_image);
  const robotsOff = noindex || override?.noindex || chrome?.settings.seo.robots_index === false;

  const meta: Array<Record<string, string>> = [
    { title: t },
    { name: "description", content: d },
    { property: "og:title", content: t },
    { property: "og:description", content: d },
    { property: "og:type", content: "website" },
    { property: "og:url", content: canonical },
    { property: "og:site_name", content: "MERIDEXGLOBAL" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: t },
    { name: "twitter:description", content: d },
  ];
  if (img) {
    meta.push({ property: "og:image", content: img }, { name: "twitter:image", content: img });
  }
  if (robotsOff) meta.push({ name: "robots", content: "noindex, nofollow" });
  return { meta, links: [{ rel: "canonical", href: canonical }] };
}
