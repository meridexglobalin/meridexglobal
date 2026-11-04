import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { CrudManager } from "@/components/admin/CrudManager";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/homepage")({ component: HomepageAdmin });

function HomepageAdmin() {
  return (
    <CrudManager
      table="homepage_sections"
      title="Homepage"
      singular="section"
      description="Edit headings, descriptions and buttons for each homepage section, reorder them, or hide a section. The hero always stays at the top."
      canCreate={false}
      canDelete={false}
      visibilityKey="is_visible"
      rowTitle={(r) => String(r.label)}
      rowSubtitle={(r) => String(r.title ?? "")}
      headerActions={
        <Button variant="outline" asChild>
          <a href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink /> Preview homepage
          </a>
        </Button>
      }
      fields={[
        { key: "eyebrow", label: "Eyebrow" },
        { key: "title", label: "Heading" },
        { key: "description", label: "Description", type: "textarea" },
        { key: "primary_label", label: "Primary button label" },
        { key: "primary_href", label: "Primary button link", type: "url" },
        { key: "secondary_label", label: "Secondary button label" },
        { key: "secondary_href", label: "Secondary button link", type: "url" },
        {
          key: "image_url",
          label: "Section image / background",
          type: "image",
          folder: "sections",
        },
        { key: "is_visible", label: "Visible on homepage", type: "switch" },
      ]}
    />
  );
}
