import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SmartLink } from "@/components/site/SmartLink";
import { Preloader } from "@/components/site/Preloader";
import { IntroContext } from "@/components/site/intro";
import { siteChromeQuery } from "@/lib/content.queries";

export const Route = createFileRoute("/_site")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteChromeQuery()),
  component: SiteLayout,
});

/** Shortest time the opening screen stays up so the name reveal can finish. */
const MIN_INTRO_MS = 1500;
/** Hard cap: never block the site longer than this, even if an image stalls. */
const MAX_INTRO_MS = 4000;

type Phase = "visible" | "finishing" | "leaving" | "gone";

function SiteLayout() {
  const { data } = useSuspenseQuery(siteChromeQuery());
  const { settings, nav, categories } = data;
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // The opening screen only runs on the first full page load — the layout
  // stays mounted across internal navigation, so it never shows again.
  const waitForHero = useRef(pathname === "/");
  const heroReady = useRef(false);
  const resolveHero = useRef<(() => void) | null>(null);
  const [phase, setPhase] = useState<Phase>("visible");

  const reportHeroReady = useCallback(() => {
    heroReady.current = true;
    resolveHero.current?.();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const reduce =
      settings.animation.reduce_motion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const hero = new Promise<void>((res) => {
      resolveHero.current = res;
      if (!waitForHero.current || heroReady.current) res();
    });
    const fonts = document.fonts?.ready.then(() => undefined) ?? Promise.resolve();
    // Measured from the start of the page load, not from when scripts finish,
    // so slow script startup never adds extra waiting on top.
    const sinceStart = performance.now();
    const wait = (ms: number) =>
      new Promise<void>((r) => timers.push(window.setTimeout(r, Math.max(0, ms - sinceStart))));

    Promise.race([
      Promise.all([hero, fonts, wait(reduce ? 200 : MIN_INTRO_MS)]),
      wait(MAX_INTRO_MS),
    ]).then(() => {
      if (cancelled) return;
      setPhase("finishing");
      timers.push(window.setTimeout(() => setPhase("leaving"), reduce ? 0 : 380));
      timers.push(window.setTimeout(() => setPhase("gone"), reduce ? 300 : 1200));
    });
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [settings.animation.reduce_motion]);

  const intro = useMemo(
    () => ({ introDone: phase === "leaving" || phase === "gone", reportHeroReady }),
    [phase, reportHeroReady],
  );

  if (settings.maintenance.enabled) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-forest px-6 text-center text-cream">
        <div className="max-w-lg">
          <img src={settings.brand.logo_url} alt="" className="mx-auto h-16 w-16" />
          <h1 className="mt-6 font-display text-4xl">{settings.contact.company_name}</h1>
          <p className="mt-4 text-cream/75">{settings.maintenance.message}</p>
          {settings.contact.phone && <p className="mt-6 text-gold">{settings.contact.phone}</p>}
        </div>
      </div>
    );
  }

  return (
    <IntroContext.Provider value={intro}>
      <MotionConfig reducedMotion={settings.animation.reduce_motion ? "always" : "user"}>
        {phase !== "gone" && (
          <Preloader
            name={(settings.contact.company_name || "MERIDEXGLOBAL").toUpperCase()}
            logoUrl={settings.brand.logo_url}
            state={phase}
          />
        )}
        {settings.announcement.enabled && settings.announcement.text && (
          <div className="relative z-50 bg-gradient-gold px-4 py-2 text-center text-xs font-semibold tracking-wide text-gold-foreground">
            {settings.announcement.href ? (
              <SmartLink
                href={settings.announcement.href}
                className="underline-offset-4 hover:underline"
              >
                {settings.announcement.text}
              </SmartLink>
            ) : (
              settings.announcement.text
            )}
          </div>
        )}
        <Header settings={settings} nav={nav} />
        <main id="main">
          <Outlet />
        </main>
        <Footer settings={settings} nav={nav} categories={categories} />
      </MotionConfig>
    </IntroContext.Provider>
  );
}
