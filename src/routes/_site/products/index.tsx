import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { PageHero } from "@/components/site/PageHero";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { productsQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/products/")({
  validateSearch: z.object({ category: z.string().optional() }),
  loader: async ({ context }) => {
    const [chrome] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(productsQuery()),
    ]);
    return { chrome };
  },
  head: ({ loaderData }) =>
    buildMeta({
      path: "/products",
      title: "Products — Indian Coffee, Red Chilli & More | MERIDEX GLOBAL",
      description:
        "Browse Indian agricultural products available for international trade enquiries with Meridexglobal.",
      chrome: loaderData?.chrome,
    }),
  component: ProductsPage,
});

function ProductsPage() {
  const { category } = Route.useSearch();
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: chrome } = useSuspenseQuery(siteChromeQuery());
  const cats = chrome.categories.filter((c) => products.some((p) => p.category?.id === c.id));
  const list = category ? products.filter((p) => p.category?.slug === category) : products;

  return (
    <>
      <PageHero
        eyebrow="Our Products"
        title="Nature's Finest. Beyond Borders."
        intro="Explore Indian agricultural products available for international trade enquiries. Grades, specifications and packaging are shared on request."
        image="/images/hero-coffee.webp"
        crumbs={[{ label: "Products" }]}
      />
      <section className="py-20 md:py-28">
        <div className="container-x">
          {cats.length > 0 && (
            <Reveal>
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
                <Link
                  to="/products"
                  search={{}}
                  className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] transition-all ${!category ? "bg-forest text-cream" : "border border-border bg-card text-forest hover:border-forest"}`}
                >
                  All
                </Link>
                {cats.map((c) => (
                  <Link
                    key={c.id}
                    to="/products"
                    search={{ category: c.slug }}
                    className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] transition-all ${category === c.slug ? "bg-forest text-cream" : "border border-border bg-card text-forest hover:border-forest"}`}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </Reveal>
          )}
          {list.length ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.08}>
                  <ProductCard product={p} size="md" />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mt-12 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
              No products in this category yet. Please send us an enquiry for specific requirements.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
