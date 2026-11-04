import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHero } from "@/components/site/PageHero";
import { ContactBlock } from "@/components/site/ContactBlock";
import { productsQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/contact")({
  loader: async ({ context }) => {
    const [chrome] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(productsQuery()),
    ]);
    return { chrome };
  },
  head: ({ loaderData }) =>
    buildMeta({
      path: "/contact",
      title: "Contact Meridexglobal — Trade Enquiries",
      description:
        "Contact Meridexglobal for Indian coffee, red chilli and product sourcing enquiries.",
      chrome: loaderData?.chrome,
    }),
  component: ContactPage,
});

function ContactPage() {
  const { data: chrome } = useSuspenseQuery(siteChromeQuery());
  const { data: products } = useSuspenseQuery(productsQuery());
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's start a conversation."
        intro="Share your requirements and our team will get back to you."
        image="/images/hero-ship.webp"
        crumbs={[{ label: "Contact" }]}
      />
      <section className="py-24 md:py-32">
        <ContactBlock
          settings={chrome.settings}
          products={products}
          sourcePage="/contact"
          section={undefined}
        />
      </section>
    </>
  );
}
