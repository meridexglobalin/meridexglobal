import { ImageOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ImgHTMLAttributes } from "react";

export type ImageStatus = "loading" | "loaded" | "error";

/**
 * Tracks an <img>'s load state, including images that finished loading
 * before hydration (their onLoad event fires before React attaches).
 */
export function useImageStatus(
  src: string | null | undefined,
  onSettled?: (s: ImageStatus) => void,
) {
  const [status, setStatus] = useState<ImageStatus>(src ? "loading" : "error");
  const ref = useRef<HTMLImageElement | null>(null);
  const settledRef = useRef(onSettled);
  settledRef.current = onSettled;

  const settle = useCallback((s: ImageStatus) => {
    setStatus(s);
    settledRef.current?.(s);
  }, []);

  useEffect(() => {
    if (!src) {
      settle("error");
      return;
    }
    const el = ref.current;
    if (el?.complete) {
      settle(el.naturalWidth > 0 ? "loaded" : "error");
    } else {
      setStatus("loading");
    }
  }, [src, settle]);

  return {
    status,
    ref,
    props: {
      onLoad: () => settle("loaded"),
      onError: () => settle("error"),
      "data-loaded": status === "loaded" ? "true" : "false",
    } as const,
  };
}

/** Clean white fallback shown when an image cannot be loaded. */
export function ImageFallback({
  label,
  className = "",
}: {
  label?: string | undefined;
  className?: string;
}) {
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center gap-2 bg-image-surface text-muted-foreground ${className}`}
      role="img"
      aria-label={label || "Image unavailable"}
    >
      <ImageOff className="h-7 w-7 opacity-60" strokeWidth={1.4} aria-hidden />
      {label && <span className="max-w-[80%] text-center text-xs">{label}</span>}
    </div>
  );
}

type FadeImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string | null | undefined;
  /** Text shown in the white fallback if the image fails. */
  fallbackLabel?: string;
  onSettled?: (s: ImageStatus) => void;
};

/**
 * Image that sits on a white surface, fades in when loaded and shows a white
 * fallback on error. Place it inside a positioned container.
 */
export function FadeImage({
  src,
  className = "",
  fallbackLabel,
  onSettled,
  alt = "",
  ...rest
}: FadeImageProps) {
  const { status, ref, props } = useImageStatus(src, onSettled);
  return (
    <>
      {src && status !== "error" && (
        <img
          ref={ref}
          src={src}
          alt={alt}
          {...rest}
          {...props}
          className={`img-fade ${className}`}
        />
      )}
      {status === "error" && <ImageFallback label={fallbackLabel ?? (alt || undefined)} />}
    </>
  );
}
