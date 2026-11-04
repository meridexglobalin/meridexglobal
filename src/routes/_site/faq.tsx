import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHero } from "@/components/site/PageHero";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { Reveal } from "@/components/site/Reveal";
import { listContentQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/faq")({
  loader: async ({ context }) => {
    const [chrome, lists] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(listContentQuery()),
    ]);
    return { chrome, faqs: lists.faqs.filter((f) => f.is_published) };
  },
  head: ({ loaderData }) => ({
    ...buildMeta({
      path: "/faq",
      title: "Frequently Asked Questions | MERIDEX GLOBAL",
      description:
        "Answers to common buyer questions about Meridexglobal products, enquiries and quotations.",
      chrome: loaderData?.chrome,
    }),
    scripts: loaderData?.faqs.length
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: loaderData.faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            }),
          },
        ]
      : [],
  }),
  component: FaqPage,
});

function FaqPage() {
  const { data: lists } = useSuspenseQuery(listContentQuery());
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title="Frequently Asked Questions"
        intro="Answers to common questions about our products, enquiries and quotations."
        image="/images/port-logistics.webp"
        crumbs={[{ label: "FAQ" }]}
      />
      <section className="py-24 md:py-32">
        <div className="container-x max-w-4xl">
          <Reveal>
            <FaqAccordion faqs={lists.faqs} />
          </Reveal>
          <Reveal className="mt-12 text-center" delay={0.1}>
            <p className="text-muted-foreground">Still have a question?</p>
            <Link
              to="/contact"
              className="mt-4 inline-flex h-12 items-center rounded-full bg-forest px-8 text-xs font-bold uppercase tracking-[0.16em] text-cream"
            >
              Contact us
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
