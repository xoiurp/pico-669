import { brand } from "@/brand";
import { AccordionPage } from "@/components/AccordionPage";
import { getContent } from "@/lib/content";
import { defaultPages } from "@/data/policies";
import type { PolicyPageContent } from "@/types/storefront";

export const metadata = {
  title: `Termos e Condições - ${brand.name}`,
  description: `Leia os termos e condições de uso da loja ${brand.name} antes de realizar suas compras.`,
};

// Texto editável no admin (chave "page:termos"); sem publicação, o padrão de src/data/policies.ts.
export default async function Page() {
  const content = await getContent<PolicyPageContent>("page:termos", defaultPages.termos);
  return <AccordionPage content={content} />;
}
