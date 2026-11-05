import { Hero } from "@/components/ab/Hero";
import { ProductRow } from "@/components/ab/ProductRow";
import { TextSection } from "@/components/ab/TextSection";
import { VideoBanner } from "@/components/ab/VideoBanner";
import { NewsletterSignup } from "@/components/ab/NewsletterSignup";
import { StoreSection } from "@/components/ab/StoreSection";
import { getHomeProductRows } from "@/lib/products";
import type { HomeContent, HomeRow } from "@/types/storefront";

/**
 * Renderiza a home a partir dos blocos (publicados ou rascunho). Os blocos de
 * produtos viram HomeRow (foto local, foto da coleção ou sem foto) e buscam os
 * itens das coleções da Shopify em paralelo.
 */
export async function HomeBlocks({ content }: { content: HomeContent }) {
  const blocks = content.blocks.filter((b) => b.enabled);
  const rowsConfig: HomeRow[] = blocks.flatMap((b) =>
    b.type === "products"
      ? [
          {
            id: b.id,
            href: b.href,
            collectionHandle: b.collectionHandle,
            intro: b.intro?.title ? b.intro : undefined,
            sectionImage: b.noImage ? false : b.sectionImage || undefined,
            sectionImageMobile: b.sectionImageMobile || undefined,
          },
        ]
      : [],
  );
  const rows = await getHomeProductRows(rowsConfig);
  const rowById = new Map(rows.map((r) => [r.id, r]));

  const heroIndex = blocks.findIndex((b) => b.type === "hero");
  const hero = heroIndex >= 0 ? blocks[heroIndex] : null;
  const rest = blocks.filter((_, i) => i !== heroIndex);

  return (
    <main>
      {hero?.type === "hero" && <Hero hero={hero} />}
      {/* content scrolls up over the fixed mobile hero (z-10 white layer) */}
      <div className="relative z-10 bg-white">
        {rest.map((b) => {
          switch (b.type) {
            case "products": {
              const row = rowById.get(b.id);
              return row ? <ProductRow key={b.id} row={row} /> : null;
            }
            case "text":
              return <TextSection key={b.id} textSection={b} />;
            case "video":
              return <VideoBanner key={b.id} banner={b} />;
            case "newsletter":
              return <NewsletterSignup key={b.id} newsletter={b} />;
            case "store":
              return <StoreSection key={b.id} />;
            default:
              return null;
          }
        })}
      </div>
    </main>
  );
}
