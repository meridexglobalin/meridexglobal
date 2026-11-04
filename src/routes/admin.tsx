import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";

export type AdminAuth = {
  userId: string | null;
  email: string;
  roles: string[];
  isAdmin: boolean;
  isStaff: boolean;
};

// Client-only gate: the session lives in browser storage. Every data read/write
// is also enforced by database security policies, so this gate is UX only.
export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Admin | MERIDEX GLOBAL" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  beforeLoad: async (): Promise<{ auth: AdminAuth }> => {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user)
      return { auth: { userId: null, email: "", roles: [], isAdmin: false, isStaff: false } };
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    const list = (roles ?? []).map((r) => r.role as string);
    return {
      auth: {
        userId: user.id,
        email: user.email ?? "",
        roles: list,
        isAdmin: list.includes("admin"),
        isStaff: list.includes("admin") || list.includes("editor"),
      },
    };
  },
  pendingComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-cream">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-forest border-t-transparent" />
    </div>
  ),
  component: AdminLayout,
});

function AdminLayout() {
  const { auth } = Route.useRouteContext();
  const navigate = useNavigate();
  if (!auth.userId) return <AdminLogin />;
  if (!auth.isStaff) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-forest px-4">
        <div className="max-w-md rounded-3xl bg-card p-10 text-center shadow-lift">
          <ShieldAlert className="mx-auto h-12 w-12 text-chilli" />
          <h1 className="mt-4 font-display text-3xl font-semibold text-forest">Access denied</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You're signed in as <strong>{auth.email}</strong>, but this account isn't authorised for
            the admin console. If you've just confirmed your email, sign out and sign in again.
          </p>
          <Button
            variant="forest"
            className="mt-6"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/admin", replace: true });
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    );
  }
  return (
    <AdminShell email={auth.email} isAdmin={auth.isAdmin}>
      <Outlet />
    </AdminShell>
  );
}
