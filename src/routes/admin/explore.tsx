import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";

export const Route = createFileRoute("/admin/explore")({ component: ExploreAdmin });

function ExploreAdmin() {
  return (
    <CrudManager
      table="explore_cards"
      title="Explore cards"
      singular="card"
      description="Large image cards in the 'Discover Meridexglobal' section. The first card is shown largest."
      visibilityKey="is_visible"
      rowTitle={(r) => String(r.title)}
      rowSubtitle={(r) => String(r.href ?? "")}
      rowImage={(r) => r.image_url as string}
      defaults={{ is_visible: true }}
      fields={[
        { key: "eyebrow", label: "Eyebrow" },
        { key: "title", label: "Title", required: true },
        { key: "description", label: "Description", type: "textarea" },
        { key: "button_label", label: "Button label" },
        { key: "href", label: "Destination", type: "url", placeholder: "/about" },
        { key: "image_url", label: "Image", type: "image", folder: "explore" },
        { key: "image_alt", label: "Image alt text", full: true },
        { key: "is_visible", label: "Visible", type: "switch" },
      ]}
    />
  );
}
