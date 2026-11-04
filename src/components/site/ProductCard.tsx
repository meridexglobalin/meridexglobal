import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { FadeImage } from "./FadeImage";
import type { ProductWithCategory } from "@/lib/types";

export function ProductCard({
  product,
  size = "lg",
}: {
  product: ProductWithCategory;
  size?: "lg" | "md";
}) {
  const label = product.name.replace(/^Indian\s+/i, "");
  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      className={`group relative block overflow-hidden rounded-3xl bg-image-surface shadow-soft transition-all duration-700 ease-premium hover:-translate-y-1.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
        size === "lg" ? "aspect-[4/5] md:aspect-[5/6]" : "aspect-[4/5]"
      }`}
    >
      <FadeImage
        src={product.featured_image}
        alt={product.image_alt ?? product.name}
        loading="lazy"
        decoding="async"
        width={1024}
        height={1280}
        className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.07]"
      />
      <div
        className="absolute inset-0 bg-gradient-card transition-opacity duration-700 group-hover:opacity-95"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-forest-deep/0 transition-colors duration-700 group-hover:bg-forest-deep/15"
        aria-hidden
      />

      {product.category && (
        <span className="absolute left-6 top-6 rounded-full border border-cream/30 bg-cream/10 px-4 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-cream backdrop-blur-md">
          {product.category.name}
        </span>
      )}
      <span className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-full bg-cream/15 text-cream backdrop-blur-md transition-all duration-500 group-hover:rotate-45 group-hover:bg-gold group-hover:text-gold-foreground">
        <ArrowUpRight className="h-5 w-5" />
      </span>

      <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
        <h3
          className={`font-display font-semibold leading-none text-cream ${size === "lg" ? "text-4xl md:text-5xl" : "text-3xl"}`}
        >
          {product.name}
        </h3>
        {product.short_description && (
          <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/75 transition-all duration-700 md:translate-y-2 md:opacity-80 md:group-hover:translate-y-0 md:group-hover:opacity-100">
            {product.short_description}
          </p>
        )}
        <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold">
          Explore {label}
          <span className="h-px w-8 bg-gold transition-all duration-500 group-hover:w-14" />
        </span>
      </div>
    </Link>
  );
}
