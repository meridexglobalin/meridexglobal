import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { PageHero } from "@/components/site/PageHero";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { Reveal } from "@/components/site/Reveal";
import { Icon } from "@/lib/icons";
import { listContentQuery, productsQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/quote")({
  validateSearch: z.object({ product: z.string().max(120).optional() }),
  loader: async ({ context }) => {
    const [chrome] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(productsQuery()),
      context.queryClient.ensureQueryData(listContentQuery()),
    ]);
    return { chrome };
  },
  head: ({ loaderData }) =>
    buildMeta({
      path: "/quote",
      title: "Request a Quote | MERIDEX GLOBAL",
      description:
        "Request a quotation for Indian coffee, red chilli or other products from Meridexglobal.",
      chrome: loaderData?.chrome,
    }),
  component: QuotePage,
});

function QuotePage() {
  const { product } = Route.useSearch();
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: lists } = useSuspenseQuery(listContentQuery());
  const steps = lists.steps.filter((s) => s.is_enabled).slice(0, 3);
  return (
    <>
      <PageHero
        eyebrow="Request a Quote"
        title="Tell us what you need."
        intro="Share your product, quantity, packaging and destination. We'll review your requirements and respond with a quotation based on agreed trade terms."
        image="/images/port-logistics.webp"
        crumbs={[{ label: "Request a Quote" }]}
      />
      <section className="py-20 md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <Reveal>
            <p className="eyebrow eyebrow-forest">What happens next</p>
            <ol className="mt-8 space-y-6">
              {steps.map((s, i) => (
                <li key={s.id} className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-gold">
                    <Icon name={s.icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
                      Step {i + 1}
                    </p>
                    <p className="font-display text-xl font-semibold text-forest">{s.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={0.1}>
            <EnquiryForm
              products={products}
              defaultProduct={product}
              sourcePage={product ? `/quote?product=${product}` : "/quote"}
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
