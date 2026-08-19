import type { ProductRow as ProductRowType } from "@/types/storefront";
import { ProductCard } from "@/components/ab/ProductCard";

export function ProductRow({ row }: { row: ProductRowType }) {
  if (row.products.length === 0) return null;
  return (
    <section className="md:grid-auto-fit last:pb-s gap-y-card-gap gap-x-card-gap first:pt-card-gap md:px-card-gap grid w-full grid-cols-2">
      {row.products.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </section>
  );
}
