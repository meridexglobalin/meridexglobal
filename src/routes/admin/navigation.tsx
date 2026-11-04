import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";
import { isAdminHref } from "@/lib/validation";

export const Route = createFileRoute("/admin/navigation")({ component: NavigationAdmin });

function NavigationAdmin() {
  return (
    <div className="space-y-14">
      {(["header", "footer"] as const).map((loc) => (
        <CrudManager
          key={loc}
          table="nav_items"
          title={loc === "header" ? "Main navigation" : "Footer quick links"}
          singular="link"
          description={
            loc === "header"
              ? "Links in the top menu. Admin links can never be added to public navigation."
              : "Links in the footer. Product categories are listed automatically."
          }
          filter={(r) => r.location === loc}
          visibilityKey="is_visible"
          rowTitle={(r) => String(r.label)}
          rowSubtitle={(r) => String(r.href)}
          defaults={{ location: loc, is_visible: true }}
          beforeSave={(v) => ({ ...v, location: loc })}
          fields={[
            { key: "label", label: "Label", required: true },
            {
              key: "href",
              label: "Link",
              type: "url",
              required: true,
              placeholder: "/about",
              validate: (v) =>
                typeof v === "string" && isAdminHref(v)
                  ? "Admin links can't be added to public navigation"
                  : null,
            },
            { key: "is_visible", label: "Visible", type: "switch" },
          ]}
        />
      ))}
    </div>
  );
}
