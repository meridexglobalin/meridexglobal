import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { useImageStatus } from "./FadeImage";

export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  crumbs = [],
}: {
  eyebrow?: string | null | undefined;
  title: string;
  intro?: string | null | undefined;
  image?: string | null | undefined;
  crumbs?: { label: string }[];
}) {
  const bg = useImageStatus(image);
  return (
    <section className="relative overflow-hidden bg-image-surface pb-20 pt-20 md:pb-28 md:pt-28">
      {image && bg.status !== "error" && (
        <img
          ref={bg.ref}
          {...bg.props}
          src={image}
          alt=""
          decoding="async"
          fetchPriority="high"
          className="img-fade animate-slow-zoom absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-cta" aria-hidden />
      <div className="pattern-meridian absolute inset-0" aria-hidden />
      <div className="container-x relative">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-cream/60">
          <Link to="/" className="hover:text-gold">
            Home
          </Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-2">
              <ChevronRight className="h-3 w-3" /> <span className="text-cream/85">{c.label}</span>
            </span>
          ))}
        </nav>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 max-w-3xl"
        >
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.02] text-cream md:text-7xl">
            {title}
          </h1>
          {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream/75">{intro}</p>}
        </motion.div>
      </div>
    </section>
  );
}

export function Prose({ text }: { text?: string | null | undefined }) {
  if (!text) return null;
  return (
    <div className="prose-cms text-base text-muted-foreground md:text-lg">
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}
