import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminPageHeader, EmptyState } from "@/components/admin/AdminShell";
import { MediaField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { friendlyError, useInvalidate } from "@/lib/admin/db";
import { isAdminHref, isValidEmail, isValidUrl } from "@/lib/validation";
import type { Json } from "@/integrations/supabase/types";

export const Route = createFileRoute("/admin/settings")({ component: SettingsAdmin });

type F = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "switch" | "image" | "email" | "url";
  help?: string;
};

const GROUPS: { key: string; title: string; description: string; fields: F[] }[] = [
  {
    key: "contact",
    title: "Contact & social",
    description: "Shown in the top bar, contact section and footer. Empty fields are hidden.",
    fields: [
      { key: "company_name", label: "Company name" },
      { key: "phone", label: "Phone" },
      { key: "whatsapp", label: "WhatsApp number", help: "With country code, e.g. +91 …" },
      {
        key: "public_email",
        label: "Public email",
        type: "email",
        help: "Only shown once it's a complete, valid address.",
      },
      { key: "address", label: "Office address", type: "textarea" },
      { key: "business_hours", label: "Business hours" },
      { key: "linkedin_url", label: "LinkedIn URL", type: "url" },
      { key: "instagram_url", label: "Instagram URL", type: "url" },
      {
        key: "show_instagram",
        label: "Show Instagram on the website",
        type: "switch",
        help: "Turn off until the account is confirmed.",
      },
      {
        key: "show_top_bar",
        label: "Show top contact strip",
        type: "switch",
        help: "The thin strip above the menu with your phone number and social links.",
      },
    ],
  },
  {
    key: "brand",
    title: "Brand",
    description: "Logo and footer text.",
    fields: [
      { key: "logo_url", label: "Logo", type: "image" },
      { key: "tagline", label: "Tagline (top bar)" },
      { key: "footer_description", label: "Footer description", type: "textarea" },
    ],
  },
  {
    key: "cta",
    title: "Header call-to-action",
    description: "The gold button in the navigation.",
    fields: [
      { key: "label", label: "Button label" },
      { key: "href", label: "Button link" },
    ],
  },
  {
    key: "announcement",
    title: "Announcement banner",
    description: "A slim banner above the navigation.",
    fields: [
      { key: "enabled", label: "Show banner", type: "switch" },
      { key: "text", label: "Text" },
      { key: "href", label: "Link (optional)" },
    ],
  },
  {
    key: "seo",
    title: "SEO defaults",
    description: "Used when a page has no specific override.",
    fields: [
      { key: "site_url", label: "Primary domain", type: "url" },
      { key: "default_title", label: "Default title" },
      { key: "default_description", label: "Default description", type: "textarea" },
      {
        key: "og_image",
        label: "Default share image URL",
        type: "url",
        help: "Full https:// URL, 1200×630.",
      },
      { key: "robots_index", label: "Allow search engines to index the site", type: "switch" },
    ],
  },
  {
    key: "animation",
    title: "Animation",
    description:
      "Visitors who request reduced motion in their device settings always get calmer animations.",
    fields: [{ key: "reduce_motion", label: "Reduce motion for everyone", type: "switch" }],
  },
  {
    key: "maintenance",
    title: "Maintenance mode",
    description:
      "Temporarily replace the public website with a notice. The admin console stays available.",
    fields: [
      { key: "enabled", label: "Maintenance mode on", type: "switch" },
      { key: "message", label: "Message", type: "textarea" },
    ],
  },
];

function SettingsAdmin() {
  const { auth } = Route.useRouteContext();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "site_settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*");
      if (error) throw error;
      return Object.fromEntries(
        (data ?? []).map((r) => [r.key, r.value as Record<string, unknown>]),
      );
    },
  });
  if (!auth.isAdmin) return <EmptyState title="Only administrators can change site settings." />;
  if (isLoading || !data) return <Loader2 className="mx-auto animate-spin" />;
  return (
    <div>
      <AdminPageHeader
        title="Contact & site settings"
        description="Changes appear on the website as soon as you save each card."
      />
      <div className="space-y-6">
        {GROUPS.map((g) => (
          <SettingsCard key={g.key} group={g} initial={data[g.key] ?? {}} />
        ))}
      </div>
    </div>
  );
}

function SettingsCard({
  group,
  initial,
}: {
  group: (typeof GROUPS)[number];
  initial: Record<string, unknown>;
}) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  const invalidate = useInvalidate();
  useEffect(() => setV(initial), [initial]);
  const pendingEmail =
    group.key === "contact" && !isValidEmail(String(v["public_email"] ?? ""))
      ? String(v["public_email_pending"] ?? "")
      : "";

  async function save() {
    for (const f of group.fields) {
      const val = String(v[f.key] ?? "").trim();
      if (f.type === "email" && val && !isValidEmail(val)) {
        toast.error(`${f.label}: enter a complete email address (e.g. name@domain.com)`);
        return;
      }
      if (f.type === "url" && val && !isValidUrl(val)) {
        toast.error(`${f.label}: enter a full https:// URL`);
        return;
      }
    }
    if (group.key === "cta" && isAdminHref(String(v["href"] ?? ""))) {
      toast.error("Admin links can't be used on the public site");
      return;
    }
    if (group.key === "announcement" && isAdminHref(String(v["href"] ?? ""))) {
      toast.error("Admin links can't be used on the public site");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key: group.key, value: v as Json });
    setSaving(false);
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    invalidate("site_settings");
    toast.success(`${group.title} saved`);
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <h2 className="font-display text-2xl font-semibold text-forest">{group.title}</h2>
      <p className="text-sm text-muted-foreground">{group.description}</p>
      {pendingEmail && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-gold/50 bg-gold/10 p-3 text-xs text-charcoal">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          Pending verification: the supplied email "{pendingEmail}" is incomplete, so no email is
          shown on the website. Enter the full address below once confirmed.
        </p>
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {group.fields.map((f) => (
          <div
            key={f.key}
            className={
              f.type === "textarea" || f.type === "image" || f.type === "switch"
                ? "sm:col-span-2"
                : ""
            }
          >
            {f.type === "switch" ? (
              <label className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 px-4 py-3">
                <span>
                  <span className="block text-sm font-semibold">{f.label}</span>
                  {f.help && <span className="block text-xs text-muted-foreground">{f.help}</span>}
                </span>
                <Switch checked={!!v[f.key]} onCheckedChange={(c) => setV({ ...v, [f.key]: c })} />
              </label>
            ) : (
              <>
                <Label className="mb-1.5 block text-xs uppercase text-muted-foreground">
                  {f.label}
                </Label>
                {f.type === "textarea" ? (
                  <Textarea
                    rows={3}
                    value={String(v[f.key] ?? "")}
                    onChange={(e) => setV({ ...v, [f.key]: e.target.value })}
                  />
                ) : f.type === "image" ? (
                  <MediaField
                    value={String(v[f.key] ?? "")}
                    onChange={(x) => setV({ ...v, [f.key]: x })}
                    folder="brand"
                  />
                ) : (
                  <Input
                    type={f.type === "email" ? "email" : "text"}
                    value={String(v[f.key] ?? "")}
                    onChange={(e) => setV({ ...v, [f.key]: e.target.value })}
                  />
                )}
                {f.help && <p className="mt-1 text-xs text-muted-foreground">{f.help}</p>}
              </>
            )}
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <Button variant="forest" onClick={save} disabled={saving}>
          {saving && <Loader2 className="animate-spin" />} Save
        </Button>
      </div>
    </section>
  );
}
