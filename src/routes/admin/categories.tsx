import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";

export const Route = createFileRoute("/admin/categories")({ component: CategoriesAdmin });

function CategoriesAdmin() {
  return (
    <CrudManager
      table="product_categories"
      title="Categories"
      singular="category"
      description="Product categories appear automatically in filters and the footer once published."
      visibilityKey="is_published"
      rowTitle={(r) => String(r.name)}
      rowSubtitle={(r) => `/${r.slug}`}
      defaults={{ is_published: true }}
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "slug", label: "Slug", type: "slug", from: "name" },
        { key: "description", label: "Description", type: "textarea" },
        { key: "is_published", label: "Published", type: "switch" },
      ]}
    />
  );
}
