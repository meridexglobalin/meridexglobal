import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2, Mail, Phone, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AdminPageHeader, EmptyState } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { friendlyError, toCsv, useInvalidate } from "@/lib/admin/db";
import { ENQUIRY_STATUSES } from "@/lib/validation";
import type { Tables } from "@/integrations/supabase/types";

type Enquiry = Tables<"enquiries">;

export const Route = createFileRoute("/admin/enquiries")({ component: EnquiriesAdmin });

const statusLabel = (s: string) => ENQUIRY_STATUSES.find((x) => x.value === s)?.label ?? s;

function EnquiriesAdmin() {
  const { auth } = Route.useRouteContext();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("active");
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "enquiries"],
    enabled: auth.isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return data;
    },
  });

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (data ?? []).filter((e) => {
      if (status === "active" && e.status === "archived") return false;
      if (status !== "active" && status !== "all" && e.status !== status) return false;
      if (!term) return true;
      return [
        e.full_name,
        e.company_name,
        e.email,
        e.country,
        e.product_name,
        e.destination,
        e.phone,
      ].some((v) => v?.toLowerCase().includes(term));
    });
  }, [data, q, status]);

  function exportCsv() {
    const cols = [
      "created_at",
      "status",
      "full_name",
      "company_name",
      "email",
      "phone",
      "country",
      "product_name",
      "quantity",
      "packaging",
      "destination",
      "message",
      "source_page",
    ];
    const blob = new Blob([toCsv(rows as unknown as Record<string, unknown>[], cols)], {
      type: "text/csv;charset=utf-8",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `meridexglobal-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (!auth.isAdmin) return <EmptyState title="Only administrators can view enquiries." />;
  const open = data?.find((e) => e.id === openId) ?? null;

  return (
    <div>
      <AdminPageHeader
        title="Enquiries"
        description="Buyer enquiries submitted through the website. Visible only to administrators."
        actions={
          <Button variant="outline" onClick={exportCsv} disabled={!rows.length}>
            <Download /> Export CSV
          </Button>
        }
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, company, email, country, product…"
            className="pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          aria-label="Filter by status"
        >
          <option value="active">All active</option>
          <option value="all">All (incl. archived)</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <Loader2 className="mx-auto mt-10 animate-spin" />
      ) : error ? (
        <p className="text-sm text-destructive">{friendlyError(error)}</p>
      ) : rows.length === 0 ? (
        <EmptyState title="No enquiries match." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Received</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((e) => (
                <tr
                  key={e.id}
                  className="cursor-pointer hover:bg-muted/40"
                  onClick={() => setOpenId(e.id)}
                >
                  <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                    {new Date(e.created_at).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{e.full_name}</p>
                    <p className="text-xs text-muted-foreground">{e.company_name || e.email}</p>
                  </td>
                  <td className="px-4 py-3">{e.product_name || "—"}</td>
                  <td className="px-4 py-3">{e.country}</td>
                  <td className="px-4 py-3">
                    <Badge variant={e.status === "new" ? "default" : "secondary"}>
                      {statusLabel(e.status)}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {open && <EnquiryDetail enquiry={open} onDeleted={() => setOpenId(null)} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function EnquiryDetail({ enquiry: e, onDeleted }: { enquiry: Enquiry; onDeleted: () => void }) {
  const { auth } = Route.useRouteContext();
  const invalidate = useInvalidate();
  const [note, setNote] = useState("");
  const [confirm, setConfirm] = useState(false);
  const notes = useQuery({
    queryKey: ["admin", "enquiry_notes", e.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enquiry_notes")
        .select("*")
        .eq("enquiry_id", e.id)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  async function setStatus(status: string) {
    const { error } = await supabase.from("enquiries").update({ status }).eq("id", e.id);
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    invalidate("enquiries");
    toast.success(`Marked as ${statusLabel(status)}`);
  }
  async function addNote() {
    if (!note.trim()) return;
    const { error } = await supabase.from("enquiry_notes").insert({
      enquiry_id: e.id,
      note: note.trim(),
      author_id: auth.userId,
      author_email: auth.email,
    });
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    setNote("");
    notes.refetch();
  }
  async function remove() {
    const { error } = await supabase.from("enquiries").delete().eq("id", e.id);
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    invalidate("enquiries");
    toast.success("Enquiry deleted");
    onDeleted();
  }

  const fields: [string, string | null][] = [
    ["Company", e.company_name],
    ["Email", e.email],
    ["Phone / WhatsApp", e.phone],
    ["Country", e.country],
    ["Product", e.product_name],
    ["Quantity", e.quantity],
    ["Packaging", e.packaging],
    ["Destination", e.destination],
    ["Submitted from", e.source_page],
  ];

  return (
    <div>
      <SheetHeader>
        <SheetTitle className="font-display text-3xl">{e.full_name}</SheetTitle>
        <SheetDescription>
          Received{" "}
          {new Date(e.created_at).toLocaleString("en-GB", {
            dateStyle: "full",
            timeStyle: "short",
          })}
        </SheetDescription>
      </SheetHeader>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="sm" variant="forest" asChild>
          <a href={`mailto:${e.email}`}>
            <Mail /> Email
          </a>
        </Button>
        {e.phone && (
          <Button size="sm" variant="outline" asChild>
            <a href={`tel:${e.phone.replace(/\s/g, "")}`}>
              <Phone /> Call
            </a>
          </Button>
        )}
      </div>
      <div className="mt-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Status
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ENQUIRY_STATUSES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatus(s.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${e.status === s.value ? "bg-forest text-cream" : "border border-border hover:border-forest"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <dl className="mt-6 divide-y divide-border rounded-xl border border-border">
        {fields
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5 text-sm">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="break-words font-medium">{v}</dd>
            </div>
          ))}
      </dl>
      {e.message && (
        <div className="mt-4 rounded-xl bg-muted/50 p-4 text-sm leading-relaxed">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Message
          </p>
          <p className="whitespace-pre-wrap">{e.message}</p>
        </div>
      )}
      <div className="mt-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Private notes
        </p>
        <ul className="space-y-2">
          {(notes.data ?? []).map((n) => (
            <li key={n.id} className="rounded-lg border border-border p-3 text-sm">
              <p className="whitespace-pre-wrap">{n.note}</p>
              <p className="mt-1 text-[0.7rem] text-muted-foreground">
                {n.author_email} ·{" "}
                {new Date(n.created_at).toLocaleString("en-GB", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </li>
          ))}
        </ul>
        <Textarea
          className="mt-3"
          rows={3}
          value={note}
          onChange={(ev) => setNote(ev.target.value)}
          placeholder="Add a private note…"
        />
        <Button size="sm" className="mt-2" onClick={addNote} disabled={!note.trim()}>
          Add note
        </Button>
      </div>
      <div className="mt-10 border-t border-border pt-4">
        <Button variant="ghost" className="text-destructive" onClick={() => setConfirm(true)}>
          <Trash2 /> Delete enquiry
        </Button>
      </div>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this enquiry?</AlertDialogTitle>
            <AlertDialogDescription>
              The enquiry and its notes will be permanently removed. Consider archiving instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={remove}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
