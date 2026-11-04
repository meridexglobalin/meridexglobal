import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminPageHeader, EmptyState } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { friendlyError } from "@/lib/admin/db";
import { emailSchema } from "@/lib/validation";

export const Route = createFileRoute("/admin/users")({ component: UsersAdmin });

function UsersAdmin() {
  const { auth } = Route.useRouteContext();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "admin">("editor");

  const allow = useQuery({
    queryKey: ["admin", "admin_allowlist"],
    enabled: auth.isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("admin_allowlist")
        .select("*")
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const members = useQuery({
    queryKey: ["admin", "user_roles"],
    enabled: auth.isAdmin,
    queryFn: async () => {
      const [{ data: roles, error }, { data: profiles }] = await Promise.all([
        supabase.from("user_roles").select("*").order("created_at"),
        supabase.from("profiles").select("id,email,display_name"),
      ]);
      if (error) throw error;
      return (roles ?? []).map((r) => ({
        ...r,
        email: profiles?.find((p) => p.id === r.user_id)?.email ?? r.user_id,
      }));
    },
  });

  if (!auth.isAdmin) return <EmptyState title="Only administrators can manage users." />;

  async function invite() {
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      toast.error("Enter a valid email");
      return;
    }
    const { error } = await supabase
      .from("admin_allowlist")
      .upsert({ email: parsed.data.toLowerCase(), role });
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    setEmail("");
    toast.success(
      "Access granted. They can now create an account at /admin and verify their email.",
    );
    allow.refetch();
    members.refetch();
  }
  async function removeAllow(e: string) {
    if (
      !window.confirm(
        `Remove ${e} from the access list? Existing roles must be revoked separately below.`,
      )
    )
      return;
    const { error } = await supabase.from("admin_allowlist").delete().eq("email", e);
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    allow.refetch();
  }
  async function revoke(id: string, label: string) {
    if (!window.confirm(`Revoke ${label}'s access now?`)) return;
    const { error } = await supabase.from("user_roles").delete().eq("id", id);
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    members.refetch();
    toast.success("Access revoked");
  }

  return (
    <div className="space-y-10">
      <AdminPageHeader
        title="Users & security"
        description="Only email addresses on the access list receive a role, and only after they verify their email. New sign-ups without an invitation have no access."
      />
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-2xl font-semibold text-forest">Invite staff</h2>
        <p className="text-sm text-muted-foreground">
          Editors manage website content. Administrators can also view enquiries, change settings
          and manage users.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="flex-1"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "editor" | "admin")}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            aria-label="Role"
          >
            <option value="editor">Editor</option>
            <option value="admin">Administrator</option>
          </select>
          <Button variant="forest" onClick={invite}>
            <UserPlus /> Grant access
          </Button>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold text-forest">Active members</h2>
        {members.isLoading ? (
          <Loader2 className="mt-4 animate-spin" />
        ) : (
          <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
            {(members.data ?? []).map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold">{m.email}</p>
                  <Badge
                    variant={m.role === "admin" ? "default" : "secondary"}
                    className="mt-1 text-[0.65rem] capitalize"
                  >
                    {m.role}
                  </Badge>
                </div>
                {m.user_id !== auth.userId ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    onClick={() => revoke(m.id, m.email)}
                  >
                    Revoke
                  </Button>
                ) : (
                  <span className="text-xs text-muted-foreground">You</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold text-forest">Access list</h2>
        <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
          {(allow.data ?? []).map((a) => (
            <li key={a.email} className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold">{a.email}</p>
                <p className="text-xs capitalize text-muted-foreground">
                  {a.role}
                  {a.note ? ` · ${a.note}` : ""}
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="text-destructive"
                onClick={() => removeAllow(a.email)}
                aria-label={`Remove ${a.email}`}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
