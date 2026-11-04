import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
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
import { MediaField, PairListField } from "./fields";
import { AdminPageHeader, EmptyState } from "./AdminShell";
import {
  friendlyError,
  swapOrder,
  useDeleteRow,
  useInvalidate,
  useSaveRow,
  useTable,
  type ColumnName,
  type Row,
} from "@/lib/admin/db";
import { ICON_NAMES, Icon } from "@/lib/icons";
import { slugify } from "@/lib/validation";

export type FieldDef = {
  key: ColumnName;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "url"
    | "image"
    | "file"
    | "number"
    | "switch"
    | "select"
    | "icon"
    | "date"
    | "pairs"
    | "tags"
    | "slug";
  options?: { value: string; label: string }[];
  required?: boolean;
  help?: string;
  placeholder?: string;
  folder?: string;
  from?: ColumnName; // slug source field
  pairKeys?: [string, string];
  pairLabels?: [string, string];
  full?: boolean;
  validate?: (v: unknown, values: Record<string, unknown>) => string | null;
  readOnlyOnEdit?: boolean;
};

export interface CrudConfig {
  table: string;
  title: string;
  description?: string;
  singular: string;
  fields: FieldDef[];
  rowTitle: (r: Row) => string;
  rowSubtitle?: (r: Row) => ReactNode;
  rowImage?: (r: Row) => string | null | undefined;
  rowIcon?: (r: Row) => string | null | undefined;
  defaults?: Record<string, unknown>;
  orderable?: boolean;
  visibilityKey?: ColumnName;
  badges?: (r: Row) => { label: string; tone?: "ok" | "muted" | "warn" }[];
  canCreate?: boolean;
  canDelete?: boolean;
  extra?: (r: Row) => ReactNode;
  beforeSave?: (
    values: Record<string, unknown>,
    existing?: Row,
  ) => Record<string, unknown> | string;
  order?: string;
  headerActions?: ReactNode;
  filter?: (r: Row) => boolean;
}

export function CrudManager(cfg: CrudConfig) {
  const { data, isLoading, error } = useTable<Row>(cfg.table, {
    order: cfg.order ?? (cfg.orderable === false ? "created_at" : "sort_order"),
  });
  const save = useSaveRow(cfg.table);
  const del = useDeleteRow(cfg.table);
  const invalidate = useInvalidate();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [confirm, setConfirm] = useState<Row | null>(null);
  const rows = (data ?? []).filter((r) => (cfg.filter ? cfg.filter(r) : true));

  async function move(i: number, d: number) {
    const a = rows[i];
    const b = rows[i + d];
    if (!a || !b) return;
    try {
      await swapOrder(cfg.table, a, b);
      invalidate(cfg.table);
    } catch (e) {
      toast.error(friendlyError(e));
    }
  }

  async function toggleVisible(r: Row) {
    if (!cfg.visibilityKey) return;
    await save
      .mutateAsync({ id: r.id, values: { [cfg.visibilityKey]: !r[cfg.visibilityKey] } })
      .catch(() => {});
  }

  return (
    <div>
      <AdminPageHeader
        title={cfg.title}
        description={cfg.description}
        actions={
          <>
            {cfg.headerActions}
            {cfg.canCreate !== false && (
              <Button variant="forest" onClick={() => setEditing("new")}>
                <Plus /> Add {cfg.singular}
              </Button>
            )}
          </>
        }
      />
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {friendlyError(error)}
        </p>
      ) : rows.length === 0 ? (
        <EmptyState
          title={`No ${cfg.title.toLowerCase()} yet`}
          action={
            cfg.canCreate !== false ? (
              <Button onClick={() => setEditing("new")}>
                <Plus /> Add {cfg.singular}
              </Button>
            ) : null
          }
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {rows.map((r, i) => {
            const hidden = cfg.visibilityKey ? !r[cfg.visibilityKey] : false;
            const img = cfg.rowImage?.(r);
            const icon = cfg.rowIcon?.(r);
            return (
              <li
                key={r.id}
                className={`flex items-center gap-3 p-3 sm:gap-4 sm:p-4 ${hidden ? "opacity-60" : ""}`}
              >
                {cfg.orderable !== false && (
                  <div className="flex flex-col">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                      aria-label="Move up"
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      disabled={i === rows.length - 1}
                      onClick={() => move(i, 1)}
                      aria-label="Move down"
                    >
                      <ArrowDown />
                    </Button>
                  </div>
                )}
                {img !== undefined && (
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {img && <img src={img} alt="" className="h-full w-full object-cover" />}
                  </div>
                )}
                {icon !== undefined && (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest text-gold">
                    <Icon name={icon} className="h-5 w-5" />
                  </span>
                )}
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => setEditing(r)}
                >
                  <p className="truncate font-semibold text-charcoal">
                    {cfg.rowTitle(r) || "Untitled"}
                  </p>
                  {cfg.rowSubtitle && (
                    <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {cfg.rowSubtitle(r)}
                    </div>
                  )}
                  {cfg.badges && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {cfg.badges(r).map((b) => (
                        <Badge
                          key={b.label}
                          variant={
                            b.tone === "ok"
                              ? "default"
                              : b.tone === "warn"
                                ? "destructive"
                                : "secondary"
                          }
                          className="text-[0.65rem]"
                        >
                          {b.label}
                        </Badge>
                      ))}
                    </div>
                  )}
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  {cfg.visibilityKey && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => toggleVisible(r)}
                      aria-label={hidden ? "Show" : "Hide"}
                      title={hidden ? "Hidden — click to show" : "Visible — click to hide"}
                    >
                      {hidden ? <EyeOff /> : <Eye />}
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setEditing(r)}
                    aria-label="Edit"
                  >
                    <Pencil />
                  </Button>
                  {cfg.canDelete !== false && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => setConfirm(r)}
                      aria-label="Delete"
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Sheet open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle className="font-display text-2xl">
              {editing === "new" ? `New ${cfg.singular}` : `Edit ${cfg.singular}`}
            </SheetTitle>
            <SheetDescription>
              Changes are published to the website as soon as you save.
            </SheetDescription>
          </SheetHeader>
          {editing && (
            <RowForm
              key={editing === "new" ? "new" : editing.id}
              cfg={cfg}
              {...(editing === "new" ? {} : { row: editing })}
              saving={save.isPending}
              onSave={async (values) => {
                const existing = editing === "new" ? undefined : editing;
                const processed = cfg.beforeSave ? cfg.beforeSave(values, existing) : values;
                if (typeof processed === "string") {
                  toast.error(processed);
                  return;
                }
                if (!existing && cfg.orderable !== false && processed["sort_order"] === undefined) {
                  processed["sort_order"] = Number(rows.at(-1)?.sort_order ?? 0) + 1;
                }
                try {
                  const saved = await save.mutateAsync(
                    existing ? { id: existing.id, values: processed } : { values: processed },
                  );
                  setEditing(cfg.extra && !existing ? saved : null);
                } catch {
                  /* toast handled */
                }
              }}
            />
          )}
          {editing && editing !== "new" && cfg.extra && (
            <div className="mt-8 border-t border-border pt-6">{cfg.extra(editing)}</div>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {cfg.singular}?</AlertDialogTitle>
            <AlertDialogDescription>
              "{confirm ? cfg.rowTitle(confirm) : ""}" will be permanently removed from the website.
              This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (confirm) del.mutate(confirm.id);
                setConfirm(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function RowForm({
  cfg,
  row,
  onSave,
  saving,
}: {
  cfg: CrudConfig;
  row?: Row | undefined;
  onSave: (v: Record<string, unknown>) => void;
  saving: boolean;
}) {
  const initial: Record<string, unknown> = {};
  for (const f of cfg.fields)
    initial[f.key] = row
      ? row[f.key]
      : (cfg.defaults?.[f.key] ??
        (f.type === "switch" ? false : f.type === "pairs" || f.type === "tags" ? [] : ""));
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: string, v: unknown) => setValues((s) => ({ ...s, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const out: Record<string, unknown> = {};
    for (const f of cfg.fields) {
      let v = values[f.key];
      if (typeof v === "string") v = v.trim();
      if (f.type === "number") v = v === "" || v == null ? null : Number(v);
      if (f.type === "date" && v === "") v = null;
      if (f.type === "slug" && typeof v === "string")
        v = slugify(v || String(values[f.from ?? "name"] ?? ""));
      if (f.required && (v === "" || v == null)) errs[f.key] = "Required";
      if (f.type === "url" && typeof v === "string" && v && !/^(https?:\/\/|\/)/.test(v))
        errs[f.key] = "Use a full https:// URL or a /path";
      const custom = f.validate?.(v, values);
      if (custom) errs[f.key] = custom;
      if (f.type === "select" && v === "") v = null;
      if (
        (f.type === "text" ||
          f.type === "textarea" ||
          f.type === "url" ||
          f.type === "image" ||
          f.type === "file") &&
        v === "" &&
        !f.required
      )
        v = null;
      out[f.key] = v;
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    onSave(out);
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2">
      {cfg.fields.map((f) => {
        const v = values[f.key];
        const err = errors[f.key];
        const wide = f.full || ["textarea", "image", "file", "pairs"].includes(f.type ?? "text");
        const id = `fld-${f.key}`;
        return (
          <div key={f.key} className={wide ? "sm:col-span-2" : ""}>
            {f.type !== "switch" && (
              <Label
                htmlFor={id}
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                {f.label}
                {f.required && <span className="text-destructive"> *</span>}
              </Label>
            )}
            {f.type === "textarea" ? (
              <Textarea
                id={id}
                value={(v as string) ?? ""}
                rows={5}
                onChange={(e) => set(f.key, e.target.value)}
                placeholder={f.placeholder}
              />
            ) : f.type === "image" || f.type === "file" ? (
              <MediaField
                value={(v as string) ?? ""}
                onChange={(x) => set(f.key, x)}
                folder={f.folder ?? cfg.table}
                accept={f.type === "image" ? "image" : "file"}
              />
            ) : f.type === "switch" ? (
              <label className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 px-4 py-3">
                <span>
                  <span className="block text-sm font-semibold text-charcoal">{f.label}</span>
                  {f.help && <span className="block text-xs text-muted-foreground">{f.help}</span>}
                </span>
                <Switch checked={!!v} onCheckedChange={(c) => set(f.key, c)} />
              </label>
            ) : f.type === "select" ? (
              <select
                id={id}
                value={(v as string) ?? ""}
                onChange={(e) => set(f.key, e.target.value || null)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">—</option>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : f.type === "icon" ? (
              <div className="flex flex-wrap gap-1.5">
                {ICON_NAMES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => set(f.key, n)}
                    title={n}
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${v === n ? "border-gold bg-forest text-gold" : "border-border text-forest hover:border-forest"}`}
                  >
                    <Icon name={n} className="h-5 w-5" />
                  </button>
                ))}
              </div>
            ) : f.type === "pairs" ? (
              <PairListField
                value={(v as Record<string, string>[]) ?? []}
                onChange={(x) => set(f.key, x)}
                keys={f.pairKeys ?? ["label", "value"]}
                labels={f.pairLabels ?? ["Label", "Value"]}
              />
            ) : f.type === "tags" ? (
              <Input
                id={id}
                value={Array.isArray(v) ? (v as string[]).join(", ") : ""}
                onChange={(e) =>
                  set(
                    f.key,
                    e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  )
                }
                placeholder="comma, separated"
              />
            ) : (
              <Input
                id={id}
                type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                value={(v as string | number | null) ?? ""}
                onChange={(e) => set(f.key, e.target.value)}
                placeholder={
                  f.placeholder ?? (f.type === "slug" ? "auto-generated from name" : undefined)
                }
                readOnly={f.readOnlyOnEdit && !!row}
                aria-invalid={!!err}
              />
            )}
            {f.help && f.type !== "switch" && (
              <p className="mt-1 text-xs text-muted-foreground">{f.help}</p>
            )}
            {err && <p className="mt-1 text-xs text-destructive">{err}</p>}
          </div>
        );
      })}
      <div className="sticky bottom-0 -mx-6 flex justify-end gap-2 border-t border-border bg-background px-6 py-4 sm:col-span-2">
        <Button type="submit" variant="forest" disabled={saving}>
          {saving && <Loader2 className="animate-spin" />} Save
        </Button>
      </div>
    </form>
  );
}
