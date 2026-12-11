import type { Metadata } from "next";
import CategoryView, { generateMetadata as baseMetadata } from "../view";

// Listagem com filtro, ordenação ou paginação na URL: renderizada a cada pedido.
export async function generateMetadata(props: { params: { category: string } }): Promise<Metadata> {
  return { ...(await baseMetadata(props)), robots: { index: false } };
}

export default CategoryView;
