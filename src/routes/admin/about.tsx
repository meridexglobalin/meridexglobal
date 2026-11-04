import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { PageEditor } from "@/components/admin/PageEditor";

export const Route = createFileRoute("/admin/about")({ component: AboutAdmin });

function AboutAdmin() {
  return (
    <div className="space-y-14">
      <div>
        <AdminPageHeader
          title="About page"
          description="Company story, mission, vision and values. The homepage About teaser is edited under Homepage."
        />
        <PageEditor
          slug="about"
          dataFields={[
            { key: "mission", label: "Mission", type: "textarea" },
            { key: "vision", label: "Vision", type: "textarea" },
            {
              key: "values",
              label: "Core values",
              type: "pairs",
              pairKeys: ["title", "text"],
              pairLabels: ["Value", "Description"],
            },
          ]}
        />
      </div>
      <CrudManager
        table="directors"
        title="Leadership"
        singular="director"
        description="Directors shown on the homepage and About page, in this order. Upload real portraits only; initials are shown until then."
        visibilityKey="is_visible"
        rowTitle={(r) => String(r.name)}
        rowSubtitle={(r) => String(r.designation ?? "")}
        rowImage={(r) => (r.photo_url as string) ?? null}
        defaults={{ designation: "Director", is_visible: true }}
        fields={[
          { key: "name", label: "Name", required: true },
          { key: "designation", label: "Designation", required: true },
          { key: "photo_url", label: "Portrait", type: "image", folder: "directors" },
          { key: "bio", label: "Biography", type: "textarea" },
          { key: "linkedin_url", label: "LinkedIn URL", type: "url", full: true },
          { key: "is_visible", label: "Visible", type: "switch" },
        ]}
      />
    </div>
  );
}
