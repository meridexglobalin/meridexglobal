import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Award, FileText, Images, Inbox, Package, Plus, Tags } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { db } from "@/lib/admin/db";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

async function count(table: string, filter?: (q: ReturnType<typeof db>) => ReturnType<typeof db>) {
  let q = db(table).select("id", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count, error } = await q;
  if (error) return null;
  return count ?? 0;
}

function Dashboard() {
  const { auth } = Route.useRouteContext();
  const stats = useQuery({
    queryKey: ["admin", "dashboard", auth.isAdmin],
    queryFn: async () => {
      const [products, categories, certs, newEnq, allEnq] = await Promise.all([
        count("products", (q) => q.eq("status", "published")),
        count("product_categories"),
        count("certifications", (q) => q.eq("is_published", true)),
        auth.isAdmin ? count("enquiries", (q) => q.eq("status", "new")) : Promise.resolve(null),
        auth.isAdmin ? count("enquiries") : Promise.resolve(null),
      ]);
      return { products, categories, certs, newEnq, allEnq };
    },
  });
  const activity = useQuery({
    queryKey: ["admin", "audit_log"],
    queryFn: async () => {
      const { data } = await supabase
        .from("audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(12);
      return data ?? [];
    },
  });

  const cards = [
    {
      label: "Published products",
      value: stats.data?.products,
      icon: Package,
      to: "/admin/products",
    },
    { label: "Categories", value: stats.data?.categories, icon: Tags, to: "/admin/categories" },
    ...(auth.isAdmin
      ? [
          {
            label: "New enquiries",
            value: stats.data?.newEnq,
            icon: Inbox,
            to: "/admin/enquiries",
            highlight: true,
          },
          {
            label: "Total enquiries",
            value: stats.data?.allEnq,
            icon: Inbox,
            to: "/admin/enquiries",
          },
        ]
      : []),
    {
      label: "Published certificates",
      value: stats.data?.certs,
      icon: Award,
      to: "/admin/certificates",
    },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Dashboard"
        description={`Welcome back${auth.email ? `, ${auth.email}` : ""}.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to as "/admin"}
            className={`rounded-2xl border p-5 transition-all hover:-translate-y-0.5 hover:shadow-soft ${"highlight" in c && c.highlight ? "border-gold bg-forest text-cream" : "border-border bg-card"}`}
          >
            <c.icon
              className={`h-5 w-5 ${"highlight" in c && c.highlight ? "text-gold" : "text-forest-soft"}`}
            />
            <p className="mt-4 font-display text-4xl font-semibold">{c.value ?? "–"}</p>
            <p
              className={`mt-1 text-xs ${"highlight" in c && c.highlight ? "text-cream/70" : "text-muted-foreground"}`}
            >
              {c.label}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-2xl font-semibold text-forest">Quick actions</h2>
          <div className="mt-4 grid gap-2">
            {[
              { to: "/admin/products", label: "Add or edit a product", icon: Plus },
              { to: "/admin/hero", label: "Update hero slides", icon: Images },
              { to: "/admin/certificates", label: "Verify & publish a certificate", icon: Award },
              { to: "/admin/about", label: "Update director profiles", icon: FileText },
              ...(auth.isAdmin
                ? [{ to: "/admin/settings", label: "Update contact details", icon: FileText }]
                : []),
            ].map((a) => (
              <Link
                key={a.to + a.label}
                to={a.to as "/admin"}
                className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-medium transition-colors hover:border-forest hover:bg-muted/40"
              >
                <a.icon className="h-4 w-4 text-gold" /> {a.label}
              </Link>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-2xl font-semibold text-forest">Recent activity</h2>
          {activity.data?.length ? (
            <ul className="mt-4 divide-y divide-border">
              {activity.data.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                  <span className="min-w-0 truncate">
                    <span className="font-semibold capitalize">{a.action}</span> ·{" "}
                    {a.entity.replace(/_/g, " ")}
                    {a.label ? <span className="text-muted-foreground"> — {a.label}</span> : null}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {new Date(a.created_at).toLocaleString("en-GB", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No changes recorded yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
