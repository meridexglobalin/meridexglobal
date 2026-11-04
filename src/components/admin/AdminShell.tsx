import { Link, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Award,
  BarChart3,
  Compass,
  ExternalLink,
  FileText,
  Globe2,
  HelpCircle,
  Home,
  Images,
  Inbox,
  LayoutTemplate,
  ListOrdered,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  Shield,
  Sparkles,
  Tags,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";

type NavDef = { to: string; label: string; icon: typeof Home; adminOnly?: boolean };
const GROUPS: { title: string; items: NavDef[] }[] = [
  {
    title: "Overview",
    items: [
      { to: "/admin", label: "Dashboard", icon: BarChart3 },
      { to: "/admin/enquiries", label: "Enquiries", icon: Inbox, adminOnly: true },
    ],
  },
  {
    title: "Website",
    items: [
      { to: "/admin/homepage", label: "Homepage", icon: LayoutTemplate },
      { to: "/admin/hero", label: "Hero slider", icon: Images },
      { to: "/admin/products", label: "Products", icon: Package },
      { to: "/admin/categories", label: "Categories", icon: Tags },
      { to: "/admin/certificates", label: "Certificates", icon: Award },
      { to: "/admin/explore", label: "Explore cards", icon: Compass },
      { to: "/admin/process", label: "Export process", icon: ListOrdered },
      { to: "/admin/about", label: "About & leadership", icon: Users },
      { to: "/admin/features", label: "Quality & features", icon: Sparkles },
      { to: "/admin/faqs", label: "FAQs", icon: HelpCircle },
      { to: "/admin/pages", label: "Pages", icon: FileText },
      { to: "/admin/media", label: "Media library", icon: Images },
    ],
  },
  {
    title: "Configuration",
    items: [
      { to: "/admin/settings", label: "Contact & site settings", icon: Settings, adminOnly: true },
      { to: "/admin/navigation", label: "Navigation & footer", icon: Globe2 },
      { to: "/admin/seo", label: "SEO", icon: Search },
      { to: "/admin/users", label: "Users & security", icon: Shield, adminOnly: true },
    ],
  },
];

function NavList({ isAdmin, onNavigate }: { isAdmin: boolean; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="space-y-6" aria-label="Admin">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="px-3 text-[0.62rem] font-bold uppercase tracking-[0.22em] text-sidebar-foreground/45">
            {g.title}
          </p>
          <ul className="mt-2 space-y-0.5">
            {g.items
              .filter((i) => isAdmin || !i.adminOnly)
              .map((i) => {
                const active =
                  i.to === "/admin"
                    ? pathname === "/admin" || pathname === "/admin/"
                    : pathname.startsWith(i.to);
                return (
                  <li key={i.to}>
                    <Link
                      to={i.to as "/admin"}
                      onClick={onNavigate}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                        active
                          ? "bg-sidebar-primary text-sidebar-primary-foreground font-semibold"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      }`}
                    >
                      <i.icon className="h-4 w-4" /> {i.label}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminShell({
  email,
  isAdmin,
  children,
}: {
  email: string;
  isAdmin: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await qc.cancelQueries();
    qc.removeQueries({ queryKey: ["admin"] });
    await supabase.auth.signOut();
    navigate({ to: "/admin", replace: true });
  }

  const brand = (
    <div className="flex items-center gap-3 px-3">
      <img src="/images/logo-mark.png" alt="" className="h-9 w-9" />
      <div className="leading-none">
        <p className="font-display text-lg font-semibold tracking-[0.1em] text-cream">
          MERIDEX<span className="text-gold">GLOBAL</span>
        </p>
        <p className="mt-1 text-[0.6rem] uppercase tracking-[0.24em] text-sidebar-foreground/50">
          Admin console
        </p>
      </div>
    </div>
  );
  const footer = (
    <div className="space-y-2 border-t border-sidebar-border pt-4">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent"
      >
        <ExternalLink className="h-4 w-4" /> View website
      </a>
      <div className="px-3 text-xs text-sidebar-foreground/55">
        <p className="truncate">{email}</p>
        <p className="mt-0.5 uppercase tracking-[0.18em] text-gold">
          {isAdmin ? "Administrator" : "Editor"}
        </p>
      </div>
      <button
        type="button"
        onClick={signOut}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent"
      >
        <LogOut className="h-4 w-4" /> Sign out
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-6 overflow-y-auto bg-sidebar py-6 lg:flex">
        {brand}
        <div className="flex-1 px-3">
          <NavList isAdmin={isAdmin} />
        </div>
        <div className="px-3">{footer}</div>
      </aside>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-sidebar px-4 lg:hidden">
        {brand}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-cream"
          aria-label="Open admin menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 overflow-y-auto border-none bg-sidebar p-4">
          <SheetTitle className="sr-only">Admin menu</SheetTitle>
          <div className="space-y-6 py-2">
            {brand}
            <NavList isAdmin={isAdmin} onNavigate={() => setOpen(false)} />
            {footer}
          </div>
        </SheetContent>
      </Sheet>
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">{children}</div>
      </main>
    </div>
  );
}

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string | undefined;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-4xl font-semibold text-forest">{title}</h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, action }: { title: string; action?: ReactNode | undefined }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
      <p className="text-muted-foreground">{title}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
