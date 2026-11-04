import { useQuery } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  FileText,
  ImageIcon,
  Library,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { db, friendlyError, uploadMedia } from "@/lib/admin/db";

export function MediaField({
  value,
  onChange,
  folder,
  accept = "image",
}: {
  value: string;
  onChange: (v: string) => void;
  folder: string;
  accept?: "image" | "file";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [libOpen, setLibOpen] = useState(false);
  const isImage = accept === "image" || /\.(png|jpe?g|webp|avif|gif)$/i.test(value);

  async function onFile(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    try {
      const url = await uploadMedia(f, folder, accept);
      onChange(url);
      toast.success("Uploaded");
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-start gap-3">
        <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
          {value ? (
            isImage ? (
              <img src={value} alt="" className="h-full w-full object-cover" />
            ) : (
              <FileText className="h-6 w-6 text-muted-foreground" />
            )
          ) : (
            <ImageIcon className="h-6 w-6 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-1 flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => input.current?.click()}
            disabled={busy}
          >
            {busy ? <Loader2 className="animate-spin" /> : <Upload />} Upload
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setLibOpen(true)}>
            <Library /> Library
          </Button>
          {value && (
            <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")}>
              <X /> Remove
            </Button>
          )}
          <input
            ref={input}
            type="file"
            className="hidden"
            accept={
              accept === "image"
                ? "image/jpeg,image/png,image/webp,image/avif,image/gif"
                : "image/*,application/pdf"
            }
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </div>
      </div>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="or paste a URL / path"
        className="text-xs"
      />
      <MediaLibraryDialog
        open={libOpen}
        onOpenChange={setLibOpen}
        onPick={(u) => {
          onChange(u);
          setLibOpen(false);
        }}
        accept={accept}
      />
    </div>
  );
}

function MediaLibraryDialog({
  open,
  onOpenChange,
  onPick,
  accept,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onPick: (url: string) => void;
  accept: "image" | "file";
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "media_assets", "picker"],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await db("media_assets")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data as { id: string; url: string; filename: string; kind: string }[];
    },
  });
  const builtIn = [
    "hero-ship",
    "hero-coffee",
    "hero-chilli",
    "product-coffee",
    "product-chilli",
    "landscape",
    "quality",
    "port-logistics",
  ].map((n) => ({
    id: n,
    url: `/images/${n}.webp`,
    filename: `${n}.webp`,
    kind: "image",
  }));
  const items = [...(data ?? []), ...builtIn].filter(
    (m) => accept === "file" || m.kind === "image",
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Media library</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <Loader2 className="mx-auto animate-spin" />
        ) : (
          <div className="grid max-h-[60vh] grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
            {items.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onPick(m.url)}
                className="group overflow-hidden rounded-lg border border-border text-left hover:border-gold"
              >
                {m.kind === "image" ? (
                  <img
                    src={m.url}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-square items-center justify-center bg-muted">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <p className="truncate px-2 py-1 text-[0.65rem] text-muted-foreground">
                  {m.filename}
                </p>
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Editable list of {a,b} pairs (specifications, values, pillars). */
export function PairListField({
  value,
  onChange,
  keys,
  labels,
  multiline = false,
}: {
  value: Record<string, string>[];
  onChange: (v: Record<string, string>[]) => void;
  keys: [string, string];
  labels: [string, string];
  multiline?: boolean;
}) {
  const list = Array.isArray(value) ? value : [];
  const set = (i: number, k: string, v: string) =>
    onChange(list.map((row, j) => (j === i ? { ...row, [k]: v } : row)));
  const move = (i: number, d: number) => {
    const next = [...list];
    const [x] = next.splice(i, 1);
    if (x) next.splice(i + d, 0, x);
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {list.map((row, i) => (
        <div
          key={i}
          className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-2"
        >
          <div className={`grid flex-1 gap-2 ${multiline ? "" : "sm:grid-cols-2"}`}>
            <Input
              value={row[keys[0]] ?? ""}
              onChange={(e) => set(i, keys[0], e.target.value)}
              placeholder={labels[0]}
            />
            {multiline ? (
              <textarea
                value={row[keys[1]] ?? ""}
                onChange={(e) => set(i, keys[1], e.target.value)}
                placeholder={labels[1]}
                rows={2}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            ) : (
              <Input
                value={row[keys[1]] ?? ""}
                onChange={(e) => set(i, keys[1], e.target.value)}
                placeholder={labels[1]}
              />
            )}
          </div>
          <div className="flex flex-col">
            <Button
              type="button"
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
              type="button"
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              disabled={i === list.length - 1}
              onClick={() => move(i, 1)}
              aria-label="Move down"
            >
              <ArrowDown />
            </Button>
          </div>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-destructive"
            onClick={() => onChange(list.filter((_, j) => j !== i))}
            aria-label="Remove"
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => onChange([...list, { [keys[0]]: "", [keys[1]]: "" }])}
      >
        <Plus /> Add row
      </Button>
    </div>
  );
}
