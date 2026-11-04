import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { createPublicClient } from "./public-client.server";
import { enquirySchema } from "./validation";
import type {
  Category,
  Certification,
  Director,
  ExploreCard,
  Faq,
  Feature,
  HeroSlide,
  HomeSection,
  NavItem,
  Page,
  ProcessStep,
  ProductImage,
  ProductWithCategory,
  SeoMeta,
  SiteSettings,
} from "./types";

const PRODUCT_SELECT = "*, category:product_categories(id,name,slug)";

const DEFAULT_SETTINGS: SiteSettings = {
  contact: {
    company_name: "MERIDEXGLOBAL",
    phone: "+91 9440115189",
    whatsapp: "",
    public_email: "",
    address: "",
    business_hours: "",
    linkedin_url: "https://www.linkedin.com/in/meridex-global",
    instagram_url: "",
    show_instagram: false,
    show_top_bar: false,
  },
  brand: {
    logo_url: "/images/logo-mark.png",
    favicon_url: "/favicon.png",
    tagline: "",
    footer_description: "",
  },
  cta: { label: "Get a Quote", href: "/quote" },
  announcement: { enabled: false, text: "", href: "" },
  seo: {
    site_name: "MERIDEXGLOBAL",
    site_url: "https://meridexglobal.in",
    default_title: "MERIDEXGLOBAL",
    default_description: "",
    og_image: "",
    robots_index: true,
  },
  animation: { reduce_motion: false },
  maintenance: { enabled: false, message: "" },
};

export interface SiteContent {
  settings: SiteSettings;
  nav: NavItem[];
  categories: Category[];
  seo: SeoMeta[];
}

/** Site-wide chrome: settings, navigation, categories, SEO overrides. */
export const getSiteChrome = createServerFn({ method: "GET" }).handler(
  async (): Promise<SiteContent> => {
    const sb = createPublicClient();
    const [settings, nav, categories, seo] = await Promise.all([
      sb.from("site_settings").select("key,value"),
      sb.from("nav_items").select("*").order("sort_order"),
      sb.from("product_categories").select("*").order("sort_order"),
      sb.from("seo_metadata").select("*"),
    ]);
    const merged: SiteSettings = structuredClone(DEFAULT_SETTINGS);
    for (const row of settings.data ?? []) {
      const k = row.key as keyof SiteSettings;
      if (k in merged) {
        (merged as unknown as Record<string, unknown>)[k] = {
          ...(merged[k] as object),
          ...((row.value as object) ?? {}),
        };
      }
    }
    return {
      settings: merged,
      nav: nav.data ?? [],
      categories: categories.data ?? [],
      seo: seo.data ?? [],
    };
  },
);

export interface HomeContent {
  sections: HomeSection[];
  slides: HeroSlide[];
  products: ProductWithCategory[];
  certifications: Certification[];
  explore: ExploreCard[];
  steps: ProcessStep[];
  directors: Director[];
  features: Feature[];
  faqs: Faq[];
}

export const getHomeContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<HomeContent> => {
    const sb = createPublicClient();
    const [sections, slides, products, certs, explore, steps, directors, features, faqs] =
      await Promise.all([
        sb.from("homepage_sections").select("*").order("sort_order"),
        sb.from("hero_slides").select("*").order("sort_order"),
        sb.from("products").select(PRODUCT_SELECT).eq("is_featured", true).order("sort_order"),
        sb.from("certifications").select("*").order("sort_order"),
        sb.from("explore_cards").select("*").order("sort_order"),
        sb.from("process_steps").select("*").order("sort_order"),
        sb.from("directors").select("*").order("sort_order"),
        sb.from("features").select("*").order("sort_order"),
        sb.from("faqs").select("*").order("sort_order").limit(6),
      ]);
    return {
      sections: sections.data ?? [],
      slides: slides.data ?? [],
      products: (products.data ?? []) as ProductWithCategory[],
      certifications: certs.data ?? [],
      explore: explore.data ?? [],
      steps: steps.data ?? [],
      directors: directors.data ?? [],
      features: features.data ?? [],
      faqs: faqs.data ?? [],
    };
  },
);

export const getProducts = createServerFn({ method: "GET" }).handler(async () => {
  const sb = createPublicClient();
  const { data } = await sb.from("products").select(PRODUCT_SELECT).order("sort_order");
  return (data ?? []) as ProductWithCategory[];
});

export const getProduct = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => {
    const sb = createPublicClient();
    const { data: product } = await sb
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", data.slug)
      .maybeSingle();
    if (!product) return null;
    const p = product as ProductWithCategory;
    const [images, related] = await Promise.all([
      sb.from("product_images").select("*").eq("product_id", p.id).order("sort_order"),
      sb.from("products").select(PRODUCT_SELECT).neq("id", p.id).order("sort_order").limit(3),
    ]);
    return {
      product: p,
      images: (images.data ?? []) as ProductImage[],
      related: (related.data ?? []) as ProductWithCategory[],
    };
  });

export const getPage = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => z.object({ slug: z.string().min(1).max(80) }).parse(d))
  .handler(async ({ data }): Promise<Page | null> => {
    const sb = createPublicClient();
    const { data: page } = await sb.from("pages").select("*").eq("slug", data.slug).maybeSingle();
    return page ?? null;
  });

export const getListContent = createServerFn({ method: "GET" }).handler(async () => {
  const sb = createPublicClient();
  const [steps, directors, features, faqs, certs] = await Promise.all([
    sb.from("process_steps").select("*").order("sort_order"),
    sb.from("directors").select("*").order("sort_order"),
    sb.from("features").select("*").order("sort_order"),
    sb.from("faqs").select("*").order("sort_order"),
    sb.from("certifications").select("*").order("sort_order"),
  ]);
  return {
    steps: (steps.data ?? []) as ProcessStep[],
    directors: (directors.data ?? []) as Director[],
    features: (features.data ?? []) as Feature[],
    faqs: (faqs.data ?? []) as Faq[],
    certifications: (certs.data ?? []) as Certification[],
  };
});

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Public enquiry submission: validated, honeypot-protected and rate limited. */
export const submitEnquiry = createServerFn({ method: "POST" })
  .validator((d: unknown) => enquirySchema.parse(d))
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const }; // silently drop bots

    const ip =
      getRequestHeader("cf-connecting-ip") ||
      getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const ipHash = await sha256(`meridex:${ip}`);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", hourAgo);
    if ((count ?? 0) >= 5) {
      return {
        ok: false as const,
        error: "Too many enquiries from your network. Please try again later or call us.",
      };
    }

    const twoMinAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    const { count: dupes } = await supabaseAdmin
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("email", data.email.toLowerCase())
      .gte("created_at", twoMinAgo);
    if ((dupes ?? 0) > 0) return { ok: true as const };

    let productId: string | null = null;
    let productName: string | null = null;
    if (data.product_slug) {
      const { data: p } = await supabaseAdmin
        .from("products")
        .select("id,name")
        .eq("slug", data.product_slug)
        .eq("status", "published")
        .maybeSingle();
      if (p) {
        productId = p.id;
        productName = p.name;
      } else if (data.product_slug === "other") {
        productName = "Other / not listed";
      }
    }

    const { error } = await supabaseAdmin.from("enquiries").insert({
      full_name: data.full_name,
      company_name: data.company_name || null,
      email: data.email.toLowerCase(),
      phone: data.phone || null,
      country: data.country,
      product_id: productId,
      product_name: productName,
      quantity: data.quantity || null,
      packaging: data.packaging || null,
      destination: data.destination || null,
      message: data.message || null,
      consent: true,
      source_page: data.source_page ?? null,
      ip_hash: ipHash,
    });
    if (error) {
      console.error("enquiry insert failed", error);
      return {
        ok: false as const,
        error: "We couldn't save your enquiry. Please try again or call us.",
      };
    }
    return { ok: true as const };
  });
