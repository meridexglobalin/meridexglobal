import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

/** Union of every column name in the public schema (keeps property access type-safe). */
export type ColumnName =
  | "action"
  | "actor_id"
  | "alt"
  | "answer"
  | "author_email"
  | "author_id"
  | "availability"
  | "bio"
  | "body"
  | "brochure_url"
  | "button_label"
  | "canonical_url"
  | "category_id"
  | "certificate_number"
  | "company_name"
  | "consent"
  | "country"
  | "created_at"
  | "data"
  | "description"
  | "designation"
  | "destination"
  | "display_name"
  | "document_url"
  | "duration_ms"
  | "email"
  | "enquiry_id"
  | "entity"
  | "entity_id"
  | "expiry_date"
  | "eyebrow"
  | "featured_image"
  | "filename"
  | "full_name"
  | "grades"
  | "href"
  | "icon"
  | "image_alt"
  | "image_url"
  | "in_sitemap"
  | "intro"
  | "ip_hash"
  | "is_active"
  | "is_enabled"
  | "is_featured"
  | "is_published"
  | "is_verified"
  | "is_visible"
  | "issuing_authority"
  | "key"
  | "kind"
  | "label"
  | "linkedin_url"
  | "location"
  | "logo_url"
  | "message"
  | "mime_type"
  | "mobile_image_url"
  | "moq"
  | "name"
  | "noindex"
  | "note"
  | "og_image"
  | "origin"
  | "packaging"
  | "path"
  | "phone"
  | "photo_url"
  | "primary_href"
  | "primary_label"
  | "product_id"
  | "product_name"
  | "quantity"
  | "question"
  | "role"
  | "secondary_href"
  | "secondary_label"
  | "seo_description"
  | "seo_title"
  | "short_description"
  | "size_bytes"
  | "slug"
  | "sort_order"
  | "source_page"
  | "specifications"
  | "status"
  | "storage_path"
  | "subtitle"
  | "tags"
  | "title"
  | "updated_at"
  | "uploaded_by"
  | "url"
  | "user_id"
  | "value"
  | "varieties"
  | "verification_url"
  | "verified_at";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = { id: string } & { [K in ColumnName]?: any };

// Admin managers work across many tables chosen at runtime; RLS enforces access.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = (table: string) => (supabase as any).from(table);

export function friendlyError(e: unknown): string {
  const msg = (e as { message?: string })?.message ?? String(e);
  if (/row-level security|permission denied/i.test(msg))
    return "You don't have permission to do that.";
  if (/duplicate key/i.test(msg)) return "That value is already in use (e.g. a duplicate slug).";
  return msg;
}

export function useTable<T = Row>(
  table: string,
  opts: { order?: string; ascending?: boolean; select?: string } = {},
) {
  const { order = "sort_order", ascending = true, select = "*" } = opts;
  return useQuery({
    queryKey: ["admin", table, order, select],
    queryFn: async () => {
      const { data, error } = await db(table).select(select).order(order, { ascending });
      if (error) throw error;
      return (data ?? []) as T[];
    },
  });
}

export function useInvalidate() {
  const qc = useQueryClient();
  return (table?: string) => {
    qc.invalidateQueries({ queryKey: table ? ["admin", table] : ["admin"] });
    qc.invalidateQueries({ queryKey: ["site"] });
  };
}

export function useSaveRow(table: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: Record<string, unknown> }) => {
      if (id) {
        const { data, error } = await db(table).update(values).eq("id", id).select().single();
        if (error) throw error;
        return data as Row;
      }
      const { data, error } = await db(table).insert(values).select().single();
      if (error) throw error;
      return data as Row;
    },
    onSuccess: () => {
      invalidate(table);
      toast.success("Saved");
    },
    onError: (e) => toast.error(friendlyError(e)),
  });
}

export function useDeleteRow(table: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate(table);
      toast.success("Deleted");
    },
    onError: (e) => toast.error(friendlyError(e)),
  });
}

/** Swap sort order of two rows. */
export async function swapOrder(table: string, a: Row, b: Row) {
  const ao = Number(a.sort_order ?? 0);
  const bo = Number(b.sort_order ?? 0);
  const [r1, r2] = await Promise.all([
    db(table)
      .update({ sort_order: bo === ao ? ao + 1 : bo })
      .eq("id", a.id),
    db(table).update({ sort_order: ao }).eq("id", b.id),
  ]);
  if (r1.error || r2.error) throw r1.error || r2.error;
}

// ---------- Media ----------
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const FILE_TYPES = [...IMAGE_TYPES, "application/pdf"];
const MAX_BYTES = 15 * 1024 * 1024;

async function optimiseImage(file: File): Promise<Blob> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const maxW = 2400;
    if (bmp.width <= maxW && file.size < 1.2 * 1024 * 1024) return file;
    const scale = Math.min(1, maxW / bmp.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.85));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

export async function uploadMedia(
  file: File,
  folder: string,
  accept: "image" | "file" = "image",
): Promise<string> {
  const allowed = accept === "image" ? IMAGE_TYPES : FILE_TYPES;
  if (!allowed.includes(file.type)) {
    throw new Error(
      accept === "image"
        ? "Please upload a JPG, PNG, WebP, AVIF or GIF image."
        : "Please upload an image or PDF.",
    );
  }
  if (file.size > MAX_BYTES) throw new Error("File is larger than 15 MB.");
  const body = file.type.startsWith("image/") ? await optimiseImage(file) : file;
  const ext =
    body.type === "image/webp"
      ? "webp"
      : (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 40) || "file";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${base}.${ext}`;
  const { error } = await supabase.storage
    .from("media")
    .upload(path, body, { contentType: body.type || file.type, upsert: false });
  if (error) throw error;
  const url = `/api/public/media/${path}`;
  const { data: user } = await supabase.auth.getUser();
  await supabase.from("media_assets").insert({
    url,
    storage_path: path,
    filename: file.name,
    mime_type: body.type || file.type,
    size_bytes: body.size,
    kind: (body.type || file.type).startsWith("image/") ? "image" : "document",
    uploaded_by: user.user?.id ?? null,
  });
  return url;
}

/** Count references to a media URL across content, to warn before deletion. */
export async function countMediaUsage(url: string): Promise<number> {
  const checks: [string, string][] = [
    ["products", "featured_image"],
    ["products", "brochure_url"],
    ["product_images", "url"],
    ["hero_slides", "image_url"],
    ["hero_slides", "mobile_image_url"],
    ["explore_cards", "image_url"],
    ["directors", "photo_url"],
    ["certifications", "logo_url"],
    ["certifications", "document_url"],
    ["homepage_sections", "image_url"],
    ["pages", "image_url"],
  ];
  const results = await Promise.all(
    checks.map(([t, c]) => db(t).select("id", { count: "exact", head: true }).eq(c, url)),
  );
  let total = results.reduce((n: number, r: { count: number | null }) => n + (r.count ?? 0), 0);
  const { data: settings } = await supabase.from("site_settings").select("value");
  for (const s of settings ?? []) if (JSON.stringify(s.value).includes(url)) total++;
  return total;
}

export function toCsv(rows: Record<string, unknown>[], columns: string[]): string {
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s; // prevent spreadsheet formula injection
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return [columns.join(","), ...rows.map((r) => columns.map((c) => esc(r[c])).join(","))].join(
    "\n",
  );
}
