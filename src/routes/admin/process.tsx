import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";

export const Route = createFileRoute("/admin/process")({ component: ProcessAdmin });

function ProcessAdmin() {
  return (
    <CrudManager
      table="process_steps"
      title="Export process"
      singular="step"
      description="Timeline steps shown on the homepage, the Process page and the quote page. Section heading is edited under Homepage."
      visibilityKey="is_enabled"
      rowTitle={(r) => String(r.title)}
      rowSubtitle={(r) => String(r.description ?? "")}
      rowIcon={(r) => r.icon as string}
      defaults={{ is_enabled: true, icon: "clipboard" }}
      fields={[
        { key: "title", label: "Title", required: true, full: true },
        { key: "description", label: "Description", type: "textarea" },
        { key: "icon", label: "Icon", type: "icon", full: true },
        { key: "is_enabled", label: "Enabled", type: "switch" },
      ]}
    />
  );
}
