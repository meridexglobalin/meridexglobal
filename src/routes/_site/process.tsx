import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHero, Prose } from "@/components/site/PageHero";
import { ProcessTimeline } from "@/components/site/ProcessTimeline";
import { Reveal } from "@/components/site/Reveal";
import { CtaBanner } from "@/components/site/HomeSections";
import { homeQuery, listContentQuery, pageQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/process")({
  loader: async ({ context }) => {
    const [chrome] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(pageQuery("process")),
      context.queryClient.ensureQueryData(listContentQuery()),
      context.queryClient.ensureQueryData(homeQuery()),
    ]);
    return { chrome };
  },
  head: ({ loaderData }) =>
    buildMeta({
      path: "/process",
      title: "Our Export Process — From Enquiry to Shipment | MERIDEX GLOBAL",
      description:
        "A clear six-step journey for international buyers: inquiry, quotation, confirmation, quality check, packing and shipment.",
      chrome: loaderData?.chrome,
    }),
  component: ProcessPage,
});

function ProcessPage() {
  const { data: page } = useSuspenseQuery(pageQuery("process"));
  const { data: lists } = useSuspenseQuery(listContentQuery());
  const { data: home } = useSuspenseQuery(homeQuery());
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow ?? "How It Works"}
        title={page?.title ?? "Our Export Process"}
        intro={page?.intro}
        image={page?.image_url}
        crumbs={[{ label: "Process" }]}
      />
      <section className="py-24 md:py-32">
        <div className="container-x">
          {page?.body && (
            <Reveal className="mx-auto mb-16 max-w-3xl text-center">
              <Prose text={page.body} />
            </Reveal>
          )}
          <ProcessTimeline steps={lists.steps} />
          <Reveal className="mt-4 text-center">
            <Link
              to="/quote"
              className="inline-flex h-12 items-center rounded-full bg-forest px-8 text-xs font-bold uppercase tracking-[0.16em] text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-soft"
            >
              Start with an enquiry
            </Link>
          </Reveal>
        </div>
      </section>
      <CtaBanner section={home.sections.find((s) => s.key === "cta")} />
    </>
  );
}
