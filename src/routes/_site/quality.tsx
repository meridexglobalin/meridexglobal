import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHero, Prose } from "@/components/site/PageHero";
import { Reveal, Stagger, StaggerItem } from "@/components/site/Reveal";
import { CertificatesSection, CtaBanner, FeaturesSection } from "@/components/site/HomeSections";
import { homeQuery, listContentQuery, pageQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/quality")({
  loader: async ({ context }) => {
    const [chrome] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(pageQuery("quality")),
      context.queryClient.ensureQueryData(listContentQuery()),
      context.queryClient.ensureQueryData(homeQuery()),
    ]);
    return { chrome };
  },
  head: ({ loaderData }) =>
    buildMeta({
      path: "/quality",
      title: "Sourcing & Quality Approach | MERIDEX GLOBAL",
      description:
        "How Meridexglobal approaches product requirements, quality coordination and export documentation.",
      chrome: loaderData?.chrome,
    }),
  component: QualityPage,
});

function QualityPage() {
  const { data: page } = useSuspenseQuery(pageQuery("quality"));
  const { data: lists } = useSuspenseQuery(listContentQuery());
  const { data: home } = useSuspenseQuery(homeQuery());
  const pillars = (
    (page?.data as { pillars?: { title: string; text: string }[] } | undefined)?.pillars ?? []
  ).filter((p) => p.title);
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow ?? "Sourcing & Quality"}
        title={page?.title ?? "Sourcing & Quality"}
        intro={page?.intro}
        image={page?.image_url}
        crumbs={[{ label: "Quality" }]}
      />
      <section className="py-24 md:py-32">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <img
              src={page?.image_url || "/images/quality.webp"}
              alt="Green coffee beans held for inspection over a jute sack"
              loading="lazy"
              className="aspect-[4/5] w-full rounded-3xl bg-image-surface object-cover shadow-lift"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow eyebrow-forest">Our Approach</p>
            <h2 className="mt-5 font-display text-4xl font-semibold leading-tight text-forest md:text-5xl">
              Requirements first. Coordination throughout.
            </h2>
            <div className="mt-6">
              <Prose text={page?.body} />
            </div>
          </Reveal>
        </div>
      </section>
      {pillars.length > 0 && (
        <section className="pb-24 md:pb-32">
          <Stagger className="container-x grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p, i) => (
              <StaggerItem key={p.title}>
                <div className="group h-full rounded-3xl border border-border bg-card p-8 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-gold/60">
                  <span className="font-display text-5xl font-semibold text-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-forest">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
      <CertificatesSection certifications={lists.certifications} />
      <FeaturesSection
        section={home.sections.find((s) => s.key === "features")}
        features={lists.features.filter((f) => f.is_visible)}
      />
      <CtaBanner section={home.sections.find((s) => s.key === "cta")} />
    </>
  );
}
