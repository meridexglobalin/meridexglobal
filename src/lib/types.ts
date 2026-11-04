import type { Tables } from "@/integrations/supabase/types";

export type HeroSlide = Tables<"hero_slides">;
export type Product = Tables<"products">;
export type ProductImage = Tables<"product_images">;
export type Category = Tables<"product_categories">;
export type Certification = Tables<"certifications">;
export type ExploreCard = Tables<"explore_cards">;
export type ProcessStep = Tables<"process_steps">;
export type Director = Tables<"directors">;
export type Feature = Tables<"features">;
export type Faq = Tables<"faqs">;
export type Page = Tables<"pages">;
export type NavItem = Tables<"nav_items">;
export type HomeSection = Tables<"homepage_sections">;
export type SeoMeta = Tables<"seo_metadata">;

export interface ContactSettings {
  company_name: string;
  phone: string;
  whatsapp: string;
  public_email: string;
  public_email_pending?: string;
  address: string;
  business_hours: string;
  linkedin_url: string;
  instagram_url: string;
  show_instagram: boolean;
  show_top_bar?: boolean;
  other_links?: { label: string; url: string }[];
}
export interface BrandSettings {
  logo_url: string;
  favicon_url: string;
  tagline: string;
  footer_description: string;
}
export interface SeoSettings {
  site_name: string;
  site_url: string;
  default_title: string;
  default_description: string;
  og_image: string;
  robots_index: boolean;
}
export interface SiteSettings {
  contact: ContactSettings;
  brand: BrandSettings;
  cta: { label: string; href: string };
  announcement: { enabled: boolean; text: string; href: string };
  seo: SeoSettings;
  animation: { reduce_motion: boolean };
  maintenance: { enabled: boolean; message: string };
}

export type ProductWithCategory = Product & {
  category: Pick<Category, "id" | "name" | "slug"> | null;
};
