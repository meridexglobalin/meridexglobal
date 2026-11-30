import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Compass, Linkedin, Target } from "lucide-react";
import { PageHero, Prose } from "@/components/site/PageHero";
import { Reveal, SectionHeading, Stagger, StaggerItem } from "@/components/site/Reveal";
import { CtaBanner, initials } from "@/components/site/HomeSections";
import { homeQuery, listContentQuery, pageQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";

interface AboutData {
  mission?: string;
  vision?: string;
  values?: { title: string; text: string }[];
}

export const Route = createFileRoute("/_site/about")({
  loader: async ({ context }) => {
    const [chrome] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(pageQuery("about")),
      context.queryClient.ensureQueryData(listContentQuery()),
      context.queryClient.ensureQueryData(homeQuery()),
    ]);
    return { chrome };
  },
  head: ({ loaderData }) =>
    buildMeta({
      path: "/about",
      title: "About Meridexglobal — Company, Mission & Leadership",
      description:
        "Learn about Meridexglobal, an emerging Indian import–export business, its mission, vision and directors.",
      chrome: loaderData?.chrome,
    }),
  component: AboutPage,
});

function AboutPage() {
  const { data: page } = useSuspenseQuery(pageQuery("about"));
  const { data: lists } = useSuspenseQuery(listContentQuery());
  const { data: home } = useSuspenseQuery(homeQuery());
  const d = (page?.data ?? {}) as AboutData;
  const directors = lists.directors.filter((x) => x.is_visible);

  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow ?? "About Us"}
        title={page?.title ?? "About Meridexglobal"}
        intro={page?.intro}
        image={page?.image_url}
        crumbs={[{ label: "About" }]}
      />

      <section className="py-24 md:py-32">
        <div className="container-x grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow eyebrow-forest">Our Story</p>
            <h2 className="mt-5 font-display text-4xl font-semibold leading-tight text-forest md:text-5xl">
              An emerging trading house with a long-term view.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Prose text={page?.body} />
          </Reveal>
        </div>
      </section>

      {(d.mission || d.vision) && (
        <section className="pb-24 md:pb-32">
          <div className="container-x grid gap-6 md:grid-cols-2">
            {d.mission && (
              <Reveal>
                <div className="h-full rounded-3xl bg-gradient-forest p-10 text-cream shadow-lift md:p-12">
                  <Target className="h-8 w-8 text-gold" strokeWidth={1.4} />
                  <p className="mt-8 text-xs font-bold uppercase tracking-[0.24em] text-gold">
                    Mission
                  </p>
                  <p className="mt-4 font-display text-2xl leading-snug md:text-3xl">{d.mission}</p>
                </div>
              </Reveal>
            )}
            {d.vision && (
              <Reveal delay={0.1}>
                <div className="h-full rounded-3xl border border-border bg-card p-10 shadow-soft md:p-12">
                  <Compass className="h-8 w-8 text-gold" strokeWidth={1.4} />
                  <p className="mt-8 text-xs font-bold uppercase tracking-[0.24em] text-forest-soft">
                    Vision
                  </p>
                  <p className="mt-4 font-display text-2xl leading-snug text-forest md:text-3xl">
                    {d.vision}
                  </p>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {directors.length > 0 && (
        <section className="bg-sand/60 py-24 md:py-32" aria-label="Leadership">
          <div className="container-x">
            <SectionHeading eyebrow="Leadership" title="The people behind Meridexglobal" />
            <Stagger className="mx-auto mt-14 grid max-w-4xl gap-6 sm:grid-cols-2">
              {directors.map((dir) => (
                <StaggerItem key={dir.id}>
                  <article className="group h-full overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lift">

                    <div
                      className={`relative w-full overflow-hidden ${dir.photo_url ? "bg-white" : "bg-gradient-forest"
                        }`}
                    >
                      {dir.photo_url ? (
                        <img
                          src={dir.photo_url}
                          alt={`Portrait of ${dir.name}`}
                          loading="lazy"
                          decoding="async"
                          className="block h-auto max-h-[560px] w-full object-contain object-top"
                        />
                      ) : (
                        <div className="flex min-h-[350px] items-center justify-center">
                          <span
                            className="font-display text-7xl font-semibold text-gold-gradient"
                            aria-hidden
                          >
                            {initials(dir.name)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-7">
                      <h3 className="font-display text-3xl font-semibold text-forest">
                        {dir.name}
                      </h3>
                      <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-gold">
                        {dir.designation}
                      </p>
                      {dir.bio && (
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                          {dir.bio}
                        </p>
                      )}
                      {dir.linkedin_url && (
                        <a
                          href={dir.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-forest hover:text-gold"
                        >
                          <Linkedin className="h-4 w-4" /> LinkedIn
                        </a>
                      )}
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {d.values && d.values.length > 0 && (
        <section className="py-24 md:py-32" aria-label="Values">
          <div className="container-x">
            <SectionHeading eyebrow="Our Values" title="What guides our work" />
            <Stagger className="mt-14 grid gap-6 md:grid-cols-3">
              {d.values.map((v, i) => (
                <StaggerItem key={v.title}>
                  <div className="h-full border-t-2 border-gold pt-6">
                    <span className="font-display text-4xl text-forest/20">0{i + 1}</span>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-forest">
                      {v.title}
                    </h3>
                    <p className="mt-2 text-muted-foreground">{v.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      <CtaBanner section={home.sections.find((s) => s.key === "cta")} />
    </>
  );
}
