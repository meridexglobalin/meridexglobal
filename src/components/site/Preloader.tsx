/**
 * Branded opening screen: logo + company name only. Rendered in the server
 * HTML so it covers the page from the first paint; CSS drives the animation
 * (works before hydration) and a CSS failsafe hides it after 6s even if
 * scripts fail.
 */
export function Preloader({
  name,
  logoUrl,
  state,
}: {
  name: string;
  logoUrl?: string;
  state: "visible" | "finishing" | "leaving";
}) {
  const letters = name.split("");
  const split = name.toUpperCase().indexOf("GLOBAL");
  return (
    <div
      className="preloader"
      data-state={state === "leaving" ? "leaving" : "visible"}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${name}`}
    >
      <div className="flex flex-col items-center px-6 text-center">
        <img
          src={logoUrl || "/images/logo-mark.png"}
          alt=""
          width={72}
          height={72}
          className="loader-mark h-16 w-16 object-contain md:h-[4.5rem] md:w-[4.5rem]"
          fetchPriority="high"
        />
        <p
          className="mt-7 font-display text-[1.9rem] font-semibold tracking-[0.22em] text-forest sm:text-4xl md:text-[2.75rem]"
          aria-hidden
        >
          {letters.map((ch, i) => (
            <span
              key={i}
              className={`loader-letter ${split >= 0 && i >= split ? "text-gold" : ""}`}
              style={{ animationDelay: `${300 + i * 55}ms` }}
            >
              {ch}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
