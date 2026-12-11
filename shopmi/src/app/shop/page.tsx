import ShopView from "./view";
import LegacyFilterRedirect from "@/components/shop/LegacyFilterRedirect";

// Listagem sem filtro: estática, renovada a cada 60s (ISR). Filtros ficam em /shop/filtro (dinâmica).
export const revalidate = 60;

export default function ShopPage() {
  return (
    <>
      <LegacyFilterRedirect />
      <ShopView />
    </>
  );
}
