import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { PageEditor } from "@/components/admin/PageEditor";

export const Route = createFileRoute("/admin/pages")({ component: PagesAdmin });

const PAGES = [
  { slug: "quality", label: "Sourcing & Quality" },
  { slug: "process", label: "Export Process" },
  { slug: "privacy-policy", label: "Privacy Policy" },
  { slug: "terms", label: "Terms of Use" },
];

function PagesAdmin() {
  const [slug, setSlug] = useState("quality");
  return (
    <div>
      <AdminPageHeader
        title="Pages"
        description="Edit page content. Privacy Policy and Terms are drafts — have them reviewed before publishing."
      />
      <div className="mb-6 flex flex-wrap gap-2">
        {PAGES.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => setSlug(p.slug)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${slug === p.slug ? "bg-forest text-cream" : "border border-border bg-card text-forest hover:border-forest"}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <PageEditor
        key={slug}
        slug={slug}
        showImage={slug === "quality" || slug === "process"}
        dataFields={
          slug === "quality"
            ? [
                {
                  key: "pillars",
                  label: "Approach pillars",
                  type: "pairs",
                  pairKeys: ["title", "text"],
                  pairLabels: ["Title", "Text"],
                },
              ]
            : []
        }
      />
    </div>
  );
}
