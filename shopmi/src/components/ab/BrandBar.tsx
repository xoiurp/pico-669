import Link from "next/link";
import { brands } from "@/data/brands";

/**
 * Horizontal, scrollable brand selector shown at the top of brand collection
 * pages. Lets the shopper switch between brands instead of being stuck on one.
 * The active brand is highlighted. Server component (just links).
 */
export function BrandBar({ activeHandle }: { activeHandle: string }) {
  return (
    <nav aria-label="marcas" className="border-b border-nav-border bg-white">
      <div className="scrollbar-hide flex gap-6 overflow-x-auto whitespace-nowrap px-4 py-3 text-[12px] lowercase sm:px-6 lg:px-8">
        {brands.map((b) => {
          const active = b.handle === activeHandle;
          return (
            <Link
              key={b.handle}
              href={`/shop/${b.handle}`}
              className={
                active
                  ? "font-moderat shrink-0 text-black underline underline-offset-4"
                  : "shrink-0 text-grey transition-colors hover:text-black"
              }
            >
              {b.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default BrandBar;
