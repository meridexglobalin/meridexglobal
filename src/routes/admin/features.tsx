import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";

export const Route = createFileRoute("/admin/features")({ component: FeaturesAdmin });

function FeaturesAdmin() {
  return (
    <CrudManager
      table="features"
      title="Quality & features"
      singular="feature"
      description="'Why Choose Us' cards on the homepage and Quality page. Describe aims and processes — avoid guarantees you can't confirm."
      visibilityKey="is_visible"
      rowTitle={(r) => String(r.title)}
      rowSubtitle={(r) => String(r.description ?? "")}
      rowIcon={(r) => r.icon as string}
      defaults={{ is_visible: true, icon: "sparkles" }}
      fields={[
        { key: "title", label: "Title", required: true, full: true },
        { key: "description", label: "Description", type: "textarea" },
        { key: "icon", label: "Icon", type: "icon", full: true },
        { key: "is_visible", label: "Visible", type: "switch" },
      ]}
    />
  );
}
