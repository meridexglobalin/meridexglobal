import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CrudManager } from "@/components/admin/CrudManager";
import { MediaField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db, friendlyError, swapOrder, useInvalidate, useTable, type Row } from "@/lib/admin/db";

export const Route = createFileRoute("/admin/products")({ component: ProductsAdmin });

function ProductsAdmin() {
  const { data: cats } = useTable<Row>("product_categories");
  const catName = (id: unknown) => cats?.find((c) => c.id === id)?.name as string | undefined;
  return (
    <CrudManager
      table="products"
      title="Products"
      singular="product"
      description="Published products appear automatically on the website, in the enquiry form and in the sitemap. Leave unknown details empty — empty fields are hidden."
      rowTitle={(r) => String(r.name)}
      rowSubtitle={(r) => `${catName(r.category_id) ?? "No category"} · /products/${r.slug}`}
      rowImage={(r) => r.featured_image as string}
      badges={(r) => [
        r.status === "published"
          ? { label: "Published", tone: "ok" }
          : { label: "Draft", tone: "muted" },
        ...(r.is_featured ? [{ label: "Featured", tone: "ok" as const }] : []),
      ]}
      defaults={{ status: "draft", is_featured: false, specifications: [], tags: [] }}
      fields={[
        { key: "name", label: "Name", required: true },
        {
          key: "slug",
          label: "URL slug",
          type: "slug",
          from: "name",
          help: "Used in /products/your-slug",
        },
        {
          key: "category_id",
          label: "Category",
          type: "select",
          options: (cats ?? []).map((c) => ({ value: c.id, label: String(c.name) })),
        },
        {
          key: "status",
          label: "Status",
          type: "select",
          required: true,
          options: [
            { value: "draft", label: "Draft (hidden)" },
            { value: "published", label: "Published" },
          ],
        },
        { key: "short_description", label: "Short description", type: "textarea" },
        {
          key: "description",
          label: "Detailed description",
          type: "textarea",
          help: "Separate paragraphs with a blank line.",
        },
        { key: "featured_image", label: "Featured image", type: "image", folder: "products" },
        { key: "image_alt", label: "Featured image alt text", full: true },
        { key: "origin", label: "Origin" },
        { key: "varieties", label: "Varieties" },
        { key: "grades", label: "Grades" },
        { key: "packaging", label: "Packaging" },
        { key: "moq", label: "Minimum order quantity" },
        { key: "availability", label: "Availability" },
        {
          key: "specifications",
          label: "Specifications",
          type: "pairs",
          pairKeys: ["label", "value"],
          pairLabels: ["Specification", "Value"],
        },
        { key: "brochure_url", label: "Brochure (PDF)", type: "file", folder: "brochures" },
        { key: "tags", label: "Tags", type: "tags", full: true },
        { key: "is_featured", label: "Featured on homepage", type: "switch" },
        { key: "seo_title", label: "SEO title", full: true },
        { key: "seo_description", label: "SEO description", type: "textarea" },
      ]}
      extra={(r) => (
        <Gallery productId={r.id} slug={String(r.slug)} published={r.status === "published"} />
      )}
    />
  );
}

function Gallery({
  productId,
  slug,
  published,
}: {
  productId: string;
  slug: string;
  published: boolean;
}) {
  const { data, isLoading } = useTable<Row>("product_images");
  const invalidate = useInvalidate();
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const images = (data ?? []).filter((i) => i.product_id === productId);

  async function add() {
    if (!url) {
      toast.error("Upload or choose an image first");
      return;
    }
    setBusy(true);
    const { error } = await db("product_images").insert({
      product_id: productId,
      url,
      alt: alt || null,
      sort_order: images.length + 1,
    });
    setBusy(false);
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    setUrl("");
    setAlt("");
    invalidate("product_images");
    toast.success("Image added");
  }
  async function remove(id: string) {
    const { error } = await db("product_images").delete().eq("id", id);
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    invalidate("product_images");
  }
  async function move(i: number, d: number) {
    const a = images[i];
    const b = images[i + d];
    if (!a || !b) return;
    try {
      await swapOrder("product_images", a, b);
      invalidate("product_images");
    } catch (e) {
      toast.error(friendlyError(e));
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-semibold text-forest">Gallery</h3>
        {published && (
          <a
            href={`/products/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
          >
            View live <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Additional images shown on the product page after the featured image.
      </p>
      {isLoading ? (
        <Loader2 className="mt-4 animate-spin" />
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((img, i) => (
            <li key={img.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <img src={String(img.url)} alt="" className="aspect-[4/3] w-full object-cover" />
              <div className="flex items-center justify-between p-1">
                <div className="flex">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                    aria-label="Move earlier"
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    disabled={i === images.length - 1}
                    onClick={() => move(i, 1)}
                    aria-label="Move later"
                  >
                    <ArrowDown />
                  </Button>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-destructive"
                  onClick={() => remove(img.id)}
                  aria-label="Remove image"
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 space-y-3 rounded-xl border border-dashed border-border p-4">
        <MediaField value={url} onChange={setUrl} folder="products" />
        <Input
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          placeholder="Alt text (describe the image)"
        />
        <Button type="button" size="sm" onClick={add} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <Plus />} Add to gallery
        </Button>
      </div>
    </div>
  );
}
