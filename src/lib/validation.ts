import { z } from "zod";

/** A real, complete email address (rejects values like "info.meridexglobal"). */
export const emailSchema = z
  .string()
  .trim()
  .max(255)
  .regex(/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i, "Enter a valid email address");

export function isValidEmail(value: string | null | undefined): boolean {
  return !!value && emailSchema.safeParse(value).success;
}

export function isValidUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/** Public navigation must never link to the admin area. */
export function isAdminHref(href: string): boolean {
  return /(^|\/)admin/i.test(href.trim());
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const enquirySchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name").max(120),
  company_name: z.string().trim().max(160).optional().or(z.literal("")),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .max(32)
    .regex(/^[+()\d\s-]*$/, "Use digits, spaces, + ( ) or -")
    .optional()
    .or(z.literal("")),
  country: z.string().trim().min(2, "Please enter your country").max(80),
  product_slug: z.string().trim().max(120).optional().or(z.literal("")),
  quantity: z.string().trim().max(120).optional().or(z.literal("")),
  packaging: z.string().trim().max(200).optional().or(z.literal("")),
  destination: z.string().trim().max(160).optional().or(z.literal("")),
  message: z.string().trim().max(3000).optional().or(z.literal("")),
  consent: z.literal(true, { errorMap: () => ({ message: "Please accept to continue" }) }),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot
  source_page: z.string().max(200).optional(),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const ENQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "quotation_sent", label: "Quotation Sent" },
  { value: "negotiating", label: "Negotiating" },
  { value: "closed", label: "Closed" },
  { value: "archived", label: "Archived" },
] as const;
