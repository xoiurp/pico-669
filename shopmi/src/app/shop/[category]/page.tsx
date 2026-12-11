import CategoryView, { generateMetadata } from "./view";
import LegacyFilterRedirect from "@/components/shop/LegacyFilterRedirect";

// Listagem sem filtro: estática, renovada a cada 60s (ISR) e servida do cache da CDN.
// Não lê searchParams de propósito; filtros/ordenação ficam em ./filtro (dinâmica).
export { generateMetadata };
export const revalidate = 60;
// vazio + dynamicParams padrão: cada coleção é gerada no primeiro acesso (inclusive as criadas depois do build)
export const generateStaticParams = async () => [];

export default function CategoryPage({ params }: { params: { category: string } }) {
  return (
    <>
      <LegacyFilterRedirect />
      <CategoryView params={params} />
    </>
  );
}
