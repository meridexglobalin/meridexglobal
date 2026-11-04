import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";

export const Route = createFileRoute("/admin/hero")({ component: HeroAdmin });

function HeroAdmin() {
  return (
    <CrudManager
      table="hero_slides"
      title="Hero slider"
      singular="slide"
      description="The cinematic slides at the top of the homepage. Reorder, hide or replace images any time."
      visibilityKey="is_active"
      rowTitle={(r) => String(r.title ?? "")}
      rowSubtitle={(r) => String(r.eyebrow ?? "")}
      rowImage={(r) => r.image_url as string}
      defaults={{ duration_ms: 7000, is_active: true }}
      fields={[
        { key: "eyebrow", label: "Eyebrow", placeholder: "GLOBAL TRADE • INDIAN ORIGINS" },
        {
          key: "duration_ms",
          label: "Duration (ms)",
          type: "number",
          help: "3000–20000",
          validate: (v) =>
            Number(v) < 3000 || Number(v) > 20000 ? "Between 3000 and 20000" : null,
        },
        {
          key: "title",
          label: "Headline",
          type: "textarea",
          required: true,
          full: true,
          help: "Press Enter to start a new line in the headline.",
        },
        { key: "subtitle", label: "Supporting text", type: "textarea" },
        { key: "image_url", label: "Desktop image", type: "image", folder: "hero" },
        {
          key: "mobile_image_url",
          label: "Mobile image (optional)",
          type: "image",
          folder: "hero",
        },
        { key: "image_alt", label: "Image alt text", full: true },
        { key: "primary_label", label: "Button 1 label" },
        { key: "primary_href", label: "Button 1 link", type: "url" },
        { key: "secondary_label", label: "Button 2 label" },
        { key: "secondary_href", label: "Button 2 link", type: "url" },
        { key: "is_active", label: "Active", type: "switch" },
      ]}
    />
  );
}
