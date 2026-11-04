import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";

export const Route = createFileRoute("/admin/seo")({ component: SeoAdmin });

function SeoAdmin() {
  return (
    <CrudManager
      table="seo_metadata"
      title="SEO"
      singular="page override"
      description="Override search titles, descriptions and share images per page. Product pages also have their own SEO fields. Site-wide defaults live in Settings."
      orderable={false}
      order="path"
      rowTitle={(r) => String(r.path)}
      rowSubtitle={(r) => String(r.title ?? "")}
      badges={(r) => [
        ...(r.noindex ? [{ label: "noindex", tone: "warn" as const }] : []),
        ...(!r.in_sitemap ? [{ label: "Not in sitemap", tone: "muted" as const }] : []),
      ]}
      defaults={{ in_sitemap: true, noindex: false }}
      fields={[
        {
          key: "path",
          label: "Page path",
          required: true,
          placeholder: "/about",
          validate: (v) =>
            typeof v === "string" && v.startsWith("/") ? null : "Must start with /",
        },
        {
          key: "canonical_url",
          label: "Canonical URL",
          type: "url",
          placeholder: "https://meridexglobal.in/about",
        },
        { key: "title", label: "Page title", full: true, help: "Aim for 50–60 characters." },
        {
          key: "description",
          label: "Meta description",
          type: "textarea",
          help: "Aim for 140–160 characters.",
        },
        {
          key: "og_image",
          label: "Social sharing image",
          type: "url",
          full: true,
          help: "Full https:// URL to a 1200×630 image.",
        },
        { key: "in_sitemap", label: "Include in sitemap", type: "switch" },
        { key: "noindex", label: "Hide from search engines", type: "switch" },
      ]}
    />
  );
}
