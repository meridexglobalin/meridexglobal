import { Link } from "@tanstack/react-router";

export function Logo({
  src,
  tone = "light",
  compact = false,
}: {
  src?: string;
  tone?: "light" | "dark";
  compact?: boolean;
}) {
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-3" aria-label="MERIDEXGLOBAL home">
      <img
        src={src || "/images/logo-mark.png"}
        alt=""
        width={44}
        height={44}
        className={`${compact ? "h-9 w-9" : "h-10 w-10 md:h-11 md:w-11"} object-contain transition-transform duration-700 ease-premium group-hover:rotate-[20deg]`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`whitespace-nowrap font-display text-[1.35rem] font-semibold tracking-[0.12em] md:text-2xl ${
            tone === "light" ? "text-cream" : "text-forest"
          }`}
        >
          MERIDEX <span className="text-gold">GLOBAL</span>
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[0.58rem] font-semibold uppercase tracking-[0.34em] ${tone === "light" ? "text-cream/60" : "text-muted-foreground"}`}
          >
            Import · Export
          </span>
        )}
      </span>
    </Link>
  );
}
