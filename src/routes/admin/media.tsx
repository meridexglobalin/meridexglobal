import { createFileRoute } from "@tanstack/react-router";
import { Copy, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { AdminPageHeader, EmptyState } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  countMediaUsage,
  friendlyError,
  uploadMedia,
  useInvalidate,
  useTable,
  type Row,
} from "@/lib/admin/db";

export const Route = createFileRoute("/admin/media")({ component: MediaAdmin });

function MediaAdmin() {
  const { data, isLoading } = useTable<Row>("media_assets", {
    order: "created_at",
    ascending: false,
  });
  const invalidate = useInvalidate();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let ok = 0;
    for (const f of Array.from(files)) {
      try {
        await uploadMedia(f, "library", "file");
        ok++;
      } catch (e) {
        toast.error(`${f.name}: ${friendlyError(e)}`);
      }
    }
    setBusy(false);
    if (input.current) input.current.value = "";
    if (ok) toast.success(`${ok} file${ok > 1 ? "s" : ""} uploaded`);
    invalidate("media_assets");
  }

  async function remove(m: Row) {
    const used = await countMediaUsage(String(m.url));
    const msg = used
      ? `This file is used in ${used} place(s) on the website. Deleting it will break those images. Delete anyway?`
      : "Delete this file permanently?";
    if (!window.confirm(msg)) return;
    if (m.storage_path) {
      const { error } = await supabase.storage.from("media").remove([String(m.storage_path)]);
      if (error) {
        toast.error(friendlyError(error));
        return;
      }
    }
    const { error } = await supabase.from("media_assets").delete().eq("id", m.id);
    if (error) {
      toast.error(friendlyError(error));
      return;
    }
    invalidate("media_assets");
    toast.success("Deleted");
  }

  return (
    <div>
      <AdminPageHeader
        title="Media library"
        description="Upload images (JPG, PNG, WebP, AVIF, GIF) and PDFs up to 15 MB. Large photos are optimised automatically. Files can be reused across the site."
        actions={
          <>
            <Button variant="forest" onClick={() => input.current?.click()} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Upload />} Upload files
            </Button>
            <input
              ref={input}
              type="file"
              multiple
              className="hidden"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif,application/pdf"
              onChange={(e) => onFiles(e.target.files)}
            />
          </>
        }
      />
      {isLoading ? (
        <Loader2 className="mx-auto animate-spin" />
      ) : !data?.length ? (
        <EmptyState title="No uploads yet. Built-in site photos are available in every image picker." />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {data.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              {m.kind === "image" ? (
                <img
                  src={String(m.url)}
                  alt={String(m.alt ?? "")}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-muted">
                  <FileText className="h-10 w-10 text-muted-foreground" />
                </div>
              )}
              <div className="p-3">
                <p className="truncate text-xs font-semibold">{String(m.filename ?? "")}</p>
                <p className="text-[0.68rem] text-muted-foreground">
                  {m.size_bytes ? `${Math.round(Number(m.size_bytes) / 1024)} KB` : ""}
                </p>
                <div className="mt-2 flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 flex-1 text-xs"
                    onClick={() => {
                      navigator.clipboard.writeText(String(m.url));
                      toast.success("Link copied");
                    }}
                  >
                    <Copy /> Copy link
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-destructive"
                    onClick={() => remove(m)}
                    aria-label="Delete file"
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
