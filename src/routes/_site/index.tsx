import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Hero } from "@/components/site/Hero";
import {
  AboutSection,
  CertificatesSection,
  CtaBanner,
  ExploreSection,
  FeaturesSection,
  LeadershipSection,
  ProductsSection,
} from "@/components/site/HomeSections";
import { ProcessTimeline } from "@/components/site/ProcessTimeline";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { ContactBlock } from "@/components/site/ContactBlock";
import { SectionHeading, Reveal } from "@/components/site/Reveal";
import { SmartLink } from "@/components/site/SmartLink";
import { homeQuery, productsQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";
import type { HomeSection } from "@/lib/types";

export const Route = createFileRoute("/_site/")({
  loader: async ({ context }) => {
    const [chrome, home] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(homeQuery()),
      context.queryClient.ensureQueryData(productsQuery()),
    ]);
    const firstSlide = home.slides.find((s) => s.is_active);
    return { chrome, heroImage: firstSlide?.image_url ?? null };
  },
  head: ({ loaderData }) => {
    const m = buildMeta({
      path: "/",
      title: "MERIDEX GLOBAL — Indian Coffee & Red Chilli Export–Import",
      description:
        "Meridexglobal connects global buyers with Indian coffee, red chilli and agricultural products through transparent sourcing and dependable trade coordination.",
      chrome: loaderData?.chrome,
    });
    const heroImage = loaderData?.heroImage;
    return {
      ...m,
      // Start downloading the first hero photo as early as possible.
      links: [
        ...(m.links ?? []),
        ...(heroImage
          ? [{ rel: "preload", as: "image", href: heroImage, fetchPriority: "high" as const }]
          : []),
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "MERIDEXGLOBAL",
            url: "https://meridexglobal.in",
            logo: "https://meridexglobal.in/images/logo-mark.png",
            telephone: loaderData?.chrome.settings.contact.phone || undefined,
            sameAs: [loaderData?.chrome.settings.contact.linkedin_url].filter(Boolean),
          }),
        },
      ],
    };
  },
  component: HomePage,
});

function HomePage() {
  const { data: home } = useSuspenseQuery(homeQuery());
  const { data: chrome } = useSuspenseQuery(siteChromeQuery());
  const { data: products } = useSuspenseQuery(productsQuery());
  const byKey = (k: string) => home.sections.find((s) => s.key === k);

  const render = (s: HomeSection) => {
    switch (s.key) {
      case "hero":
        return <Hero key={s.id} slides={home.slides} />;
      case "products":
        return <ProductsSection key={s.id} section={s} products={home.products} />;
      case "certificates":
        return <CertificatesSection key={s.id} section={s} certifications={home.certifications} />;
      case "explore":
        return <ExploreSection key={s.id} section={s} cards={home.explore} />;
      case "process":
        return (
          <section
            key={s.id}
            className="relative overflow-hidden py-24 md:py-32"
            aria-label="Export process"
          >
            <div className="container-x">
              <SectionHeading eyebrow={s.eyebrow} title={s.title} description={s.description} />
              <div className="mt-16 md:mt-20">
                <ProcessTimeline steps={home.steps} />
              </div>
              {s.primary_label && (
                <Reveal className="text-center">
                  <SmartLink
                    href={s.primary_href}
                    className="inline-flex h-12 items-center rounded-full border border-forest/30 px-7 text-xs font-bold uppercase tracking-[0.16em] text-forest transition-all hover:bg-forest hover:text-cream"
                  >
                    {s.primary_label}
                  </SmartLink>
                </Reveal>
              )}
            </div>
          </section>
        );
      case "about":
        return (
          <>
            <AboutSection key={s.id} section={s} />
            <LeadershipSection directors={home.directors} />
          </>
        );
      case "features":
        return <FeaturesSection key={s.id} section={s} features={home.features} />;
      case "cta":
        return <CtaBanner key={s.id} section={s} />;
      case "faq":
        return home.faqs.length ? (
          <section key={s.id} className="py-24 md:py-32" aria-label="Frequently asked questions">
            <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <SectionHeading
                  align="left"
                  eyebrow={s.eyebrow}
                  title={s.title}
                  description={s.description}
                />
                {s.primary_label && (
                  <Reveal delay={0.1}>
                    <SmartLink
                      href={s.primary_href}
                      className="mt-8 inline-flex text-xs font-bold uppercase tracking-[0.18em] text-forest underline-offset-8 hover:underline"
                    >
                      {s.primary_label} →
                    </SmartLink>
                  </Reveal>
                )}
              </div>
              <Reveal delay={0.1}>
                <FaqAccordion faqs={home.faqs} />
              </Reveal>
            </div>
          </section>
        ) : null;
      case "contact":
        return (
          <section key={s.id} className="bg-sand/60 py-24 md:py-32" aria-label="Contact">
            <ContactBlock
              settings={chrome.settings}
              products={products}
              section={s}
              sourcePage="/"
            />
          </section>
        );
      default:
        return null;
    }
  };

  // Hero always leads the page even if reordered.
  const hero = byKey("hero");
  const rest = home.sections.filter((s) => s.key !== "hero");
  return (
    <>
      {hero && render(hero)}
      {rest.map(render)}
    </>
  );
}
