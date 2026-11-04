import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { MediaField, PairListField } from "./fields";
import { useSaveRow, useTable, type Row } from "@/lib/admin/db";

export type DataFieldDef = {
  key: string;
  label: string;
  type: "textarea" | "pairs";
  pairKeys?: [string, string];
  pairLabels?: [string, string];
};

export function PageEditor({
  slug,
  dataFields = [],
  showImage = true,
}: {
  slug: string;
  dataFields?: DataFieldDef[];
  showImage?: boolean;
}) {
  const { data, isLoading } = useTable<Row>("pages", { order: "slug" });
  const page = data?.find((p) => p.slug === slug);
  const save = useSaveRow("pages");
  const [v, setV] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (page) setV({ ...page, data: { ...((page.data as object) ?? {}) } });
  }, [page]);

  if (isLoading || !v) return <Loader2 className="animate-spin text-muted-foreground" />;
  if (!page) return <p className="text-sm text-muted-foreground">Page not found.</p>;
  const d = (v["data"] ?? {}) as Record<string, unknown>;
  const set = (k: string, x: unknown) => setV((s) => ({ ...s!, [k]: x }));
  const setData = (k: string, x: unknown) =>
    setV((s) => ({ ...s!, data: { ...(s!["data"] as object), [k]: x } }));

  return (
    <form
      className="space-y-5 rounded-2xl border border-border bg-card p-6"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate({
          id: page.id,
          values: {
            title: v["title"],
            eyebrow: v["eyebrow"] || null,
            intro: v["intro"] || null,
            body: v["body"] || null,
            image_url: v["image_url"] || null,
            status: v["status"],
            data: v["data"],
          },
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label className="mb-1.5 block text-xs uppercase text-muted-foreground">Title</Label>
          <Input
            value={String(v["title"] ?? "")}
            onChange={(e) => set("title", e.target.value)}
            required
          />
        </div>
        <div>
          <Label className="mb-1.5 block text-xs uppercase text-muted-foreground">Eyebrow</Label>
          <Input
            value={String(v["eyebrow"] ?? "")}
            onChange={(e) => set("eyebrow", e.target.value)}
          />
        </div>
      </div>
      <div>
        <Label className="mb-1.5 block text-xs uppercase text-muted-foreground">Introduction</Label>
        <Textarea
          rows={2}
          value={String(v["intro"] ?? "")}
          onChange={(e) => set("intro", e.target.value)}
        />
      </div>
      <div>
        <Label className="mb-1.5 block text-xs uppercase text-muted-foreground">Body</Label>
        <Textarea
          rows={10}
          value={String(v["body"] ?? "")}
          onChange={(e) => set("body", e.target.value)}
        />
        <p className="mt-1 text-xs text-muted-foreground">Separate paragraphs with a blank line.</p>
      </div>
      {dataFields.map((f) => (
        <div key={f.key}>
          <Label className="mb-1.5 block text-xs uppercase text-muted-foreground">{f.label}</Label>
          {f.type === "textarea" ? (
            <Textarea
              rows={3}
              value={String(d[f.key] ?? "")}
              onChange={(e) => setData(f.key, e.target.value)}
            />
          ) : (
            <PairListField
              value={(d[f.key] as Record<string, string>[]) ?? []}
              onChange={(x) => setData(f.key, x)}
              keys={f.pairKeys ?? ["title", "text"]}
              labels={f.pairLabels ?? ["Title", "Text"]}
              multiline
            />
          )}
        </div>
      ))}
      {showImage && (
        <div>
          <Label className="mb-1.5 block text-xs uppercase text-muted-foreground">
            Header image
          </Label>
          <MediaField
            value={String(v["image_url"] ?? "")}
            onChange={(x) => set("image_url", x)}
            folder="pages"
          />
        </div>
      )}
      <label className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3">
        <span>
          <span className="block text-sm font-semibold">Published</span>
          <span className="block text-xs text-muted-foreground">
            Draft pages are hidden from visitors.
          </span>
        </span>
        <Switch
          checked={v["status"] === "published"}
          onCheckedChange={(c) => set("status", c ? "published" : "draft")}
        />
      </label>
      <div className="flex justify-end">
        <Button type="submit" variant="forest" disabled={save.isPending}>
          {save.isPending && <Loader2 className="animate-spin" />} Save page
        </Button>
      </div>
    </form>
  );
}
