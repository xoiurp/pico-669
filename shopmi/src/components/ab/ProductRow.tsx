import type { ProductRow as ProductRowType } from "@/types/storefront";
import Image from "next/image";
import Link from "next/link";
import { ProductRail } from "@/components/ab/ProductRail";
import { TextSection } from "@/components/ab/TextSection";

// Seção da home: título + texto + botão → banner (local ou imagem da coleção na Shopify) →
// faixa de até 12 produtos. Coleção vazia mostra só texto + banner; sem banner, não renderiza nada.
export function ProductRow({ row }: { row: ProductRowType }) {
  if (row.products.length === 0 && !row.image) return null;
  return (
    <>
      {row.intro && (
        <TextSection
          textSection={{ lines: [row.intro.title, row.intro.text], cta: row.intro.cta, href: row.href }}
        />
      )}
      {row.image && (
        <Link prefetch={false}
          href={row.href}
          aria-label={row.intro?.title ?? row.id}
          className="relative block aspect-[1080/1314] w-full overflow-hidden bg-placeholder lg:aspect-[1920/853]"
        >
          {/* mobile e desktop têm artes próprias; a oculta não é baixada (lazy + display:none) */}
          <Image src={row.imageMobile ?? row.image} alt="" fill sizes="100vw" className="object-cover lg:hidden" />
          <Image src={row.image} alt="" fill sizes="100vw" className="hidden object-cover lg:block" />
        </Link>
      )}
      {row.products.length > 0 && <ProductRail products={row.products} />}
    </>
  );
}
