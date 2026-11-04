import { Link } from "@tanstack/react-router";
import { PageHero, Prose } from "./PageHero";
import type { Page } from "@/lib/types";

export function LegalPage({ page, fallbackTitle }: { page: Page | null; fallbackTitle: string }) {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={page?.title ?? fallbackTitle}
        intro={page?.intro}
        crumbs={[{ label: page?.title ?? fallbackTitle }]}
      />
      <section className="py-20 md:py-28">
        <div className="container-x max-w-3xl">
          {page ? (
            <Prose text={page.body} />
          ) : (
            <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
              <h2 className="font-display text-3xl font-semibold text-forest">
                This page is being finalised.
              </h2>
              <p className="mt-3 text-muted-foreground">
                Our {fallbackTitle.toLowerCase()} is currently under review. For any questions about
                how we handle your information, please contact us.
              </p>
              <Link
                to="/contact"
                className="mt-6 inline-flex rounded-full bg-forest px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream"
              >
                Contact us
              </Link>
            </div>
          )}
          {page?.updated_at && (
            <p className="mt-10 text-xs text-muted-foreground">
              Last updated{" "}
              {new Date(page.updated_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
