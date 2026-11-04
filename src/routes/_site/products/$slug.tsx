import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronRight, Download, Phone } from "lucide-react";
import { useState } from "react";
import { motion } from "motion/react";
import { ProductCard } from "@/components/site/ProductCard";
import { ImageFallback, useImageStatus } from "@/components/site/FadeImage";
import { Prose } from "@/components/site/PageHero";
import { Reveal, SectionHeading } from "@/components/site/Reveal";
import { productQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/products/$slug")({
  loader: async ({ context, params }) => {
    const [chrome, data] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(productQuery(params.slug)),
    ]);
    if (!data) throw notFound();
    return { chrome, product: data.product };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData)
      return {
        meta: [
          { title: "Product unavailable | MERIDEX GLOBAL" },
          { name: "robots", content: "noindex" },
        ],
      };
    const p = loaderData.product;
    const m = buildMeta({
      path: `/products/${params.slug}`,
      title: p.seo_title || `${p.name} | MERIDEX GLOBAL`,
      description:
        p.seo_description || p.short_description || `Enquire about ${p.name} with Meridexglobal.`,
      chrome: loaderData.chrome,
      image: p.featured_image,
    });
    return {
      ...m,
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            description: p.short_description ?? undefined,
            category: p.category?.name,
            brand: { "@type": "Brand", name: "MERIDEXGLOBAL" },
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-x py-40 text-center">
      <h1 className="font-display text-5xl text-forest">Product not found</h1>
      <p className="mt-4 text-muted-foreground">
        This product may have been moved or is not currently listed.
      </p>
      <Link
        to="/products"
        className="mt-8 inline-flex rounded-full bg-forest px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream"
      >
        View all products
      </Link>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(productQuery(slug));
  const { data: chrome } = useSuspenseQuery(siteChromeQuery());
  const [active, setActive] = useState(0);
  if (!data) return null;
  const { product: p, images, related } = data;
  const gallery = [
    ...(p.featured_image
      ? [{ id: "featured", url: p.featured_image, alt: p.image_alt ?? p.name }]
      : []),
    ...images.map((i) => ({ id: i.id, url: i.url, alt: i.alt ?? p.name })),
  ];
  const specs = Array.isArray(p.specifications)
    ? (p.specifications as { label: string; value: string }[]).filter((s) => s?.label && s?.value)
    : [];
  const facts = [
    { label: "Category", value: p.category?.name },
    { label: "Origin", value: p.origin },
    { label: "Varieties", value: p.varieties },
    { label: "Grades", value: p.grades },
    { label: "Packaging", value: p.packaging },
    { label: "Minimum order", value: p.moq },
    { label: "Availability", value: p.availability },
  ].filter((f) => f.value);
  const phone = chrome.settings.contact.phone;

  return (
    <>
      <section className="bg-forest-deep pb-16 pt-10 text-cream md:pb-24">
        <div className="container-x">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-cream/60"
          >
            <Link to="/" className="hover:text-gold">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/products" className="hover:text-gold">
              Products
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-cream/85">{p.name}</span>
          </nav>
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-image-surface md:aspect-[5/5]">
                {gallery[active] && (
                  <GalleryImage
                    key={gallery[active].id}
                    src={gallery[active].url}
                    alt={gallery[active].alt}
                  />
                )}
              </div>
              {gallery.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                  {gallery.map((g, i) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`Show image ${i + 1}`}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${i === active ? "border-gold" : "border-transparent opacity-60 hover:opacity-100"}`}
                    >
                      <img
                        src={g.url}
                        alt=""
                        loading="lazy"
                        className="h-full w-full bg-image-surface object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center">
              {p.category && <p className="eyebrow">{p.category.name}</p>}
              <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.02] md:text-7xl">
                {p.name}
              </h1>
              {p.short_description && (
                <p className="mt-6 text-lg leading-relaxed text-cream/75">{p.short_description}</p>
              )}
              {facts.length > 0 && (
                <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-cream/10 bg-cream/10">
                  {facts.map((f) => (
                    <div key={f.label} className="bg-forest-deep p-4">
                      <dt className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-gold">
                        {f.label}
                      </dt>
                      <dd className="mt-1 text-sm text-cream">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="mt-10 flex flex-wrap gap-3">
                <Link
                  to="/quote"
                  search={{ product: p.slug }}
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-gold px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-gold-foreground shadow-gold transition-transform hover:-translate-y-0.5"
                >
                  Request a Quote{" "}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                {p.brochure_url && (
                  <a
                    href={p.brochure_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-cream hover:bg-cream hover:text-forest"
                  >
                    <Download className="h-4 w-4" /> Brochure
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-cream hover:bg-cream hover:text-forest"
                  >
                    <Phone className="h-4 w-4" /> Call us
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-[1.2fr_0.8fr]">
          <Reveal>
            <p className="eyebrow eyebrow-forest">Overview</p>
            <h2 className="mt-5 font-display text-4xl font-semibold text-forest">
              About this product
            </h2>
            <div className="mt-6">
              <Prose text={p.description} />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            {specs.length > 0 ? (
              <div className="rounded-3xl border border-border bg-card p-8 shadow-soft">
                <h2 className="font-display text-2xl font-semibold text-forest">Specifications</h2>
                <dl className="mt-6 divide-y divide-border">
                  {specs.map((s) => (
                    <div key={s.label} className="flex justify-between gap-6 py-3 text-sm">
                      <dt className="text-muted-foreground">{s.label}</dt>
                      <dd className="text-right font-semibold text-charcoal">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : (
              <div className="rounded-3xl bg-gradient-forest p-8 text-cream shadow-lift">
                <h2 className="font-display text-2xl font-semibold">Specifications on request</h2>
                <p className="mt-3 text-sm leading-relaxed text-cream/75">
                  Share your preferred grade, specifications, quantity and packaging, and we'll
                  respond with what can be arranged.
                </p>
                <Link
                  to="/quote"
                  search={{ product: p.slug }}
                  className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold"
                >
                  Send requirements <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-sand/60 py-20 md:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="More Products" title="You may also be interested in" />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ProductCard key={r.id} product={r} size="md" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function GalleryImage({ src, alt }: { src: string; alt: string }) {
  const img = useImageStatus(src);
  if (img.status === "error") return <ImageFallback label={alt} />;
  return (
    <motion.img
      ref={img.ref}
      {...img.props}
      src={src}
      alt={alt}
      decoding="async"
      initial={{ scale: 1.04 }}
      animate={{ scale: img.status === "loaded" ? 1 : 1.04 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="img-fade h-full w-full object-cover"
    />
  );
}
