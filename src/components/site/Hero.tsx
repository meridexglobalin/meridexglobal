import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SmartLink } from "./SmartLink";
import { useImageStatus, type ImageStatus } from "./FadeImage";
import { useIntro } from "./intro";
import type { HeroSlide } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

const content: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
  exit: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.4, ease: EASE } },
};
const line: Variants = {
  hidden: { y: "108%" },
  show: { y: 0, transition: { duration: 1.05, ease: EASE } },
  exit: { y: "-108%", opacity: 0, transition: { duration: 0.5, ease: EASE } },
};

function SlideImage({
  slide,
  first,
  reduce,
  onSettled,
}: {
  slide: HeroSlide;
  first: boolean;
  reduce: boolean;
  onSettled: (s: ImageStatus) => void;
}) {
  const { status, ref, props } = useImageStatus(slide.image_url, onSettled);
  return (
    <>
      {status === "error" && <div className="absolute inset-0 bg-gradient-forest" aria-hidden />}
      {slide.image_url && status !== "error" && (
        <picture>
          {slide.mobile_image_url && (
            <source media="(max-width: 767px)" srcSet={slide.mobile_image_url} />
          )}
          <img
            ref={ref}
            src={slide.image_url}
            alt={slide.image_alt ?? ""}
            {...props}
            className={`img-fade h-full w-full object-cover object-[65%_center] md:object-center ${reduce ? "" : "animate-kenburns"}`}
            fetchPriority={first ? "high" : "auto"}
            decoding="async"
            width={1920}
            height={1088}
          />
        </picture>
      )}
    </>
  );
}

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const active = slides.filter((s) => s.is_active);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [backdropReady, setBackdropReady] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const { introDone, reportHeroReady } = useIntro();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const parallax = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0.2]);

  const count = active.length;
  const go = useCallback((n: number) => setIndex(((n % count) + count) % count), [count]);
  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  // No slides → nothing to wait for.
  useEffect(() => {
    if (!count) reportHeroReady();
  }, [count, reportHeroReady]);

  const onFirstSettled = useCallback(() => {
    setBackdropReady(true);
    reportHeroReady();
  }, [reportHeroReady]);

  // Warm the cache for the other slides once the first one is showing,
  // so crossfades never reveal an empty frame.
  useEffect(() => {
    if (!backdropReady) return;
    active.slice(1).forEach((s) => {
      if (s.image_url) {
        const img = new Image();
        img.decoding = "async";
        img.src = s.image_url;
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backdropReady]);

  // Pause when the tab is hidden
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const running = !paused && introDone;
  const timer = useRef<{ remaining: number; idx: number } | null>(null);
  const currentDuration = active[index]?.duration_ms || 3000;
  useEffect(() => {
    if (count < 2) return;
    if (!timer.current || timer.current.idx !== index) {
      timer.current = { remaining: currentDuration, idx: index };
    }
    if (!running) return;
    const t0 = performance.now();
    const handle = window.setTimeout(next, Math.max(timer.current.remaining, 300));
    return () => {
      window.clearTimeout(handle);
      if (timer.current && timer.current.idx === index) {
        timer.current.remaining -= performance.now() - t0;
      }
    };
  }, [index, running, next, count, currentDuration]);

  const slide = active[index] ?? active[0];
  if (!count || !slide) return null;
  const lines = slide.title.split(/\n+/).filter(Boolean);

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative h-[92svh] min-h-[600px] w-full overflow-hidden bg-image-surface md:h-[100svh] md:max-h-[1000px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
    >
      {/* Background layers */}
      <motion.div className="absolute inset-0" style={reduce ? {} : { y: parallax }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.id}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: EASE }}
          >
            <SlideImage
              slide={slide}
              first={index === 0}
              reduce={reduce}
              onSettled={index === 0 ? onFirstSettled : () => {}}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div
        className={`absolute inset-0 bg-gradient-hero transition-opacity duration-700 ${backdropReady ? "opacity-100" : "opacity-0"}`}
        aria-hidden
      />
      <div
        className={`absolute inset-0 bg-gradient-hero-bottom transition-opacity duration-700 ${backdropReady ? "opacity-100" : "opacity-0"}`}
        aria-hidden
      />

      {/* Content */}
      <motion.div
        className="container-x relative flex h-full flex-col justify-center pb-28 pt-40 md:pb-20 lg:pt-28"
        style={reduce ? {} : { opacity: fade }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            className="max-w-3xl"
            aria-live="polite"
            variants={content}
            initial="hidden"
            animate={introDone ? "show" : "hidden"}
            exit="exit"
          >
            {slide.eyebrow && (
              <motion.p variants={rise} className="eyebrow">
                {slide.eyebrow}
              </motion.p>
            )}
            <h1 className="mt-6 font-display text-[2.75rem] font-semibold leading-[1.02] text-cream sm:text-6xl lg:text-[5.4rem]">
              {lines.map((l, i) => (
                <span key={i} className="block overflow-hidden pb-[0.06em]">
                  <motion.span className="block" variants={line}>
                    {l}
                  </motion.span>
                </span>
              ))}
            </h1>
            {slide.subtitle && (
              <motion.p
                variants={rise}
                className="mt-6 max-w-xl text-base leading-relaxed text-cream/80 md:text-lg"
              >
                {slide.subtitle}
              </motion.p>
            )}
            <div className="mt-9 flex flex-wrap gap-3">
              {slide.primary_label && (
                <motion.div variants={rise}>
                  <SmartLink
                    href={slide.primary_href}
                    className="group inline-flex h-13 items-center gap-2 rounded-full bg-gradient-gold px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-gold-foreground shadow-gold transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    {slide.primary_label}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </SmartLink>
                </motion.div>
              )}
              {slide.secondary_label && (
                <motion.div variants={rise}>
                  <SmartLink
                    href={slide.secondary_href}
                    className="inline-flex items-center gap-2 rounded-full border border-cream/40 bg-cream/10 px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-cream backdrop-blur-md transition-all duration-300 hover:bg-cream hover:text-forest"
                  >
                    {slide.secondary_label}
                  </SmartLink>
                </motion.div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Slide indicators — small, centred at the bottom */}
      {count > 1 && (
        <div
          className="absolute inset-x-0 bottom-6 z-10 flex justify-center gap-2 md:bottom-8"
          role="tablist"
          aria-label="Choose slide"
        >
          {active.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}: ${s.title.replace(/\n+/g, " ")}`}
              onClick={() => go(i)}
              className="py-3"
            >
              <span className="block h-[2px] w-7 overflow-hidden rounded-full bg-cream/30 md:w-9">
                {i === index ? (
                  <span
                    key={`${s.id}-${index}`}
                    className="animate-progress block h-full w-full bg-gold"
                    style={{
                      animationDuration: `${s.duration_ms || 3000}ms`,
                      animationPlayState: running ? "running" : "paused",
                    }}
                  />
                ) : (
                  <span
                    className={`block h-full bg-cream/60 transition-all duration-500 ${i < index ? "w-full" : "w-0"}`}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
