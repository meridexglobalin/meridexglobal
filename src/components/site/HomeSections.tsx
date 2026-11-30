import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, ExternalLink, Linkedin } from "lucide-react";
import { useRef } from "react";
import { Reveal, SectionHeading, Stagger, StaggerItem } from "./Reveal";
import { ProductCard } from "./ProductCard";
import { SmartLink } from "./SmartLink";
import { ImageFallback, useImageStatus } from "./FadeImage";
import { Icon } from "@/lib/icons";
import type {
  Certification,
  Director,
  ExploreCard,
  Feature,
  HomeSection,
  ProductWithCategory,
} from "@/lib/types";

export function ProductsSection({
  section,
  products,
}: {
  section?: HomeSection | undefined;
  products: ProductWithCategory[];
}) {
  if (!products.length) return null;
  return (
    <section className="relative py-24 md:py-32" aria-labelledby="products-heading">
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow={section?.eyebrow}
            title={section?.title}
            description={section?.description}
          />
          {section?.primary_label && (
            <Reveal delay={0.15}>
              <SmartLink
                href={section.primary_href}
                className="group inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-forest"
              >
                {section.primary_label}
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-forest/25 transition-all group-hover:bg-forest group-hover:text-cream">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </SmartLink>
            </Reveal>
          )}
        </div>
        <Stagger
          className={`mx-auto mt-14 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3 ${products.length === 1 ? "max-w-sm sm:grid-cols-1 lg:grid-cols-1" : ""}`}
        >
          {products.map((p) => (
            <StaggerItem key={p.id}>
              <ProductCard product={p} size="md" />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function CertificatesSection({
  section,
  certifications,
}: {
  section?: HomeSection | undefined;
  certifications: Certification[];
}) {
  const certs = certifications.filter((c) => c.is_published && c.is_verified);
  if (!certs.length) return null;
  return (
    <section
      className="border-y border-border bg-ivory py-16 md:py-20"
      aria-label="Certificates and registrations"
    >
      <div className="container-x">
        <Reveal className="text-center">
          <p className="eyebrow eyebrow-forest justify-center">
            {section?.eyebrow || "Certificates & Registrations"}
          </p>
        </Reveal>
        <Stagger className="mt-10 flex flex-wrap justify-center gap-5">
          {certs.map((c) => (
            <StaggerItem key={c.id} className="w-[calc(50%-0.625rem)] sm:w-48">
              <div className="group flex h-full flex-col items-center rounded-2xl border border-border bg-card p-5 text-center transition-all duration-500 hover:-translate-y-1 hover:shadow-gold">
                <div className="flex h-20 w-full items-center justify-center">
                  {c.logo_url ? (
                    <img
                      src={c.logo_url}
                      alt={`${c.title} logo`}
                      loading="lazy"
                      className="max-h-16 max-w-[80%] object-contain transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <Icon name="badge" className="h-10 w-10 text-gold" />
                  )}
                </div>
                <p className="mt-3 text-sm font-semibold text-forest">{c.title}</p>
                {c.certificate_number && (
                  <p className="mt-1 text-xs text-muted-foreground">No. {c.certificate_number}</p>
                )}
                {c.expiry_date && (
                  <p className="text-xs text-muted-foreground">
                    Valid until{" "}
                    {new Date(c.expiry_date).toLocaleDateString("en-GB", {
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                )}
                {c.verification_url && (
                  <a
                    href={c.verification_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-forest-soft hover:text-gold"
                  >
                    Verify <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function ExploreItem({ card, index }: { card: ExploreCard; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const img = useImageStatus(card.image_url);
  return (
    <Reveal delay={index * 0.12} className={index === 0 ? "lg:row-span-2" : ""}>
      <div ref={ref} className="h-full">
        <SmartLink
          href={card.href}
          className={`group relative block h-full overflow-hidden rounded-3xl bg-image-surface ${index === 0 ? "min-h-[440px] lg:min-h-[640px]" : "min-h-[300px]"}`}
        >
          {card.image_url && img.status !== "error" && (
            <motion.img
              ref={img.ref}
              {...img.props}
              src={card.image_url}
              alt={card.image_alt ?? ""}
              loading="lazy"
              decoding="async"
              style={reduce ? {} : { y }}
              className="img-fade absolute inset-x-0 -top-[15%] h-[130%] w-full object-cover group-hover:scale-[1.06]"
            />
          )}
          {img.status === "error" && <ImageFallback />}
          <div className="absolute inset-0 bg-gradient-card" aria-hidden />
          <div className="relative flex h-full min-h-[inherit] flex-col justify-end p-7 md:p-10">
            {card.eyebrow && <p className="eyebrow">{card.eyebrow}</p>}
            <h3
              className={`mt-4 font-display font-semibold leading-none text-cream ${index === 0 ? "text-4xl md:text-6xl" : "text-3xl md:text-4xl"}`}
            >
              {card.title}
            </h3>
            {card.description && (
              <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/75 md:max-h-0 md:overflow-hidden md:opacity-0 md:transition-all md:duration-700 md:group-hover:max-h-32 md:group-hover:opacity-100 lg:max-h-none lg:opacity-100">
                {card.description}
              </p>
            )}
            {card.button_label && (
              <span className="mt-6 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-cream">
                {card.button_label}
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/30 transition-all duration-500 group-hover:rotate-45 group-hover:border-gold group-hover:bg-gold group-hover:text-gold-foreground">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </span>
            )}
          </div>
        </SmartLink>
      </div>
    </Reveal>
  );
}

export function ExploreSection({
  section,
  cards,
}: {
  section?: HomeSection | undefined;
  cards: ExploreCard[];
}) {
  if (!cards.length) return null;
  return (
    <section className="bg-sand/60 py-24 md:py-32" aria-label="Explore Meridexglobal">
      <div className="container-x">
        <SectionHeading
          eyebrow={section?.eyebrow}
          title={section?.title}
          description={section?.description}
        />
        <div className="mt-14 grid gap-6 lg:grid-cols-2 lg:grid-rows-2">
          {cards.map((c, i) => (
            <ExploreItem key={c.id} card={c} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutSection({
  section,
}: {
  section?: HomeSection | undefined;
}) {
  const aboutImg = useImageStatus(section?.image_url || "/images/landscape.webp");
  return (
    <section className="relative overflow-hidden py-24 md:py-32" aria-label="About Meridexglobal">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-image-surface">
            {aboutImg.status === "error" && <ImageFallback />}
            <motion.img
              ref={aboutImg.ref}
              {...aboutImg.props}
              src={section?.image_url || "/images/landscape.webp"}
              alt="Green plantation hills in India at sunrise"
              loading="lazy"
              decoding="async"
              className="img-fade h-full w-full object-cover"
              initial={{ scale: 1.15, clipPath: "inset(12% 12% 12% 12%)" }}
              whileInView={{ scale: 1, clipPath: "inset(0% 0% 0% 0%)" }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className="absolute -bottom-6 -right-4 hidden rounded-2xl bg-forest p-6 text-cream shadow-lift md:block lg:-right-10">
            <p className="font-display text-2xl leading-tight">Coffee · Red Chilli</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-gold">Our initial focus</p>
          </div>
        </Reveal>
        <div>
          <SectionHeading align="left" eyebrow={section?.eyebrow} title={section?.title} />
          <Reveal delay={0.1}>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
              {section?.description}
            </p>
          </Reveal>
          {section?.primary_label && (
            <Reveal delay={0.3}>
              <SmartLink
                href={section.primary_href}
                className="group mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-forest px-7 text-xs font-bold uppercase tracking-[0.16em] text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-soft"
              >
                {section.primary_label}{" "}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </SmartLink>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}


/**
 * Large editorial leadership portraits for the homepage.
 * Uses the existing directors records and uploaded photo URLs.
 */
export function LeadershipSection({ directors }: { directors: Director[] }) {
  const visibleDirectors = directors.filter((director) => director.is_visible);
  if (!visibleDirectors.length) return null;

  return (
    <section className="bg-ivory py-24 md:py-32" aria-label="Leadership team">
      <div className="container-x">
        <div className="grid gap-8 md:grid-cols-2 md:items-end">
          <Reveal>
            <p className="eyebrow eyebrow-forest">The Team</p>
            <h2 className="mt-5 max-w-xl font-display text-4xl font-semibold leading-tight text-forest md:text-5xl">
              Meet the people behind Meridexglobal
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
              Get to know the leadership guiding our business and its approach to international trade.
            </p>
          </Reveal>
        </div>

        <Stagger
          className={`mt-14 grid items-start gap-x-10 gap-y-14 ${visibleDirectors.length === 1
              ? "mx-auto max-w-xl grid-cols-1"
              : "grid-cols-1 sm:grid-cols-2"
            }`}
        >
          {visibleDirectors.map((director) => (
            <StaggerItem key={director.id} className="min-w-0">
              <article className="group">
                <div className="w-full max-w-[380px] bg-transparent">
                  {director.photo_url ? (
                    <img
                      src={director.photo_url}
                      alt={`Portrait of ${director.name}`}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full object-contain object-center"
                    />
                  ) : (
                    <div className="flex min-h-[350px] items-center justify-center bg-gradient-forest">
                      <span className="font-display text-8xl text-gold-gradient">
                        {initials(director.name)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-start justify-between gap-4 pt-6">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-forest md:text-3xl">
                      {director.name}
                    </h3>
                    <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-forest-soft md:text-sm">
                      {director.designation}
                    </p>
                    {director.bio && (
                      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
                        {director.bio}
                      </p>
                    )}
                  </div>
                  {director.linkedin_url && (
                    <a
                      href={director.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${director.name} on LinkedIn`}
                      className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-forest/20 text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export function FeaturesSection({
  section,
  features,
}: {
  section?: HomeSection | undefined;
  features: Feature[];
}) {
  if (!features.length) return null;
  return (
    <section
      className="relative overflow-hidden bg-ivory py-24 md:py-32"
      aria-label="Why choose us"
    >
      <div className="container-x">
        <SectionHeading
          eyebrow={section?.eyebrow}
          title={section?.title}
          description={section?.description}
        />
        <Reveal delay={0.2}>
          <span className="mx-auto mt-8 block h-px w-24 bg-gradient-gold" aria-hidden />
        </Reveal>

        <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <StaggerItem key={f.id} className="h-full">
              <article className="group relative h-full overflow-hidden rounded-2xl border border-gold/25 bg-background p-8 shadow-[0_10px_40px_-20px_color-mix(in_oklab,var(--forest)_25%,transparent)] transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_24px_60px_-24px_color-mix(in_oklab,var(--forest)_35%,transparent)] md:p-10">
                <span
                  className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-gold transition-transform duration-700 ease-premium group-hover:scale-x-100"
                  aria-hidden
                />
                <span className="absolute right-6 top-5 font-display text-5xl font-medium leading-none text-gold/25 transition-colors duration-500 group-hover:text-gold/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 text-forest transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-gold-foreground">
                  <Icon name={f.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-7 font-display text-2xl font-semibold leading-tight text-forest">
                  {f.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-[0.95rem]">
                  {f.description}
                </p>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function CtaBanner({ section }: { section?: HomeSection | undefined }) {
  const bg = useImageStatus(section?.image_url || "/images/port-logistics.webp");
  if (!section) return null;
  return (
    <section
      className="relative overflow-hidden bg-image-surface py-28 md:py-40"
      aria-label="Request a quote"
    >
      {bg.status !== "error" && (
        <img
          ref={bg.ref}
          {...bg.props}
          src={section.image_url || "/images/port-logistics.webp"}
          alt=""
          loading="lazy"
          decoding="async"
          className="img-fade animate-slow-zoom absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-cta" aria-hidden />
      <div className="container-x relative">
        <Reveal className="max-w-2xl">
          {section.eyebrow && <p className="eyebrow">{section.eyebrow}</p>}
          <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.05] text-cream md:text-6xl">
            {section.title}
          </h2>
          {section.description && (
            <p className="mt-6 text-lg text-cream/80">{section.description}</p>
          )}
          <div className="mt-10 flex flex-wrap gap-3">
            {section.primary_label && (
              <SmartLink
                href={section.primary_href}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-gold px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-gold-foreground shadow-gold transition-transform hover:-translate-y-0.5"
              >
                {section.primary_label}{" "}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </SmartLink>
            )}
            {section.secondary_label && (
              <SmartLink
                href={section.secondary_href}
                className="inline-flex items-center gap-2 rounded-full border border-cream/40 bg-cream/10 px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-cream backdrop-blur-md transition-all hover:bg-cream hover:text-forest"
              >
                {section.secondary_label}
              </SmartLink>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
