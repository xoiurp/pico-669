import { brand } from "@/brand";
import { AccordionPage } from "@/components/AccordionPage";
import { getContent } from "@/lib/content";
import { defaultPages } from "@/data/policies";
import type { PolicyPageContent } from "@/types/storefront";

export const metadata = {
  title: `FAQ - ${brand.name}`,
  description: `Perguntas frequentes sobre pedidos, envio, devoluções, pagamentos e mais.`,
};

// Texto editável no admin (chave "page:faq"); sem publicação, o padrão de src/data/policies.ts.
export default async function Page() {
  const content = await getContent<PolicyPageContent>("page:faq", defaultPages.faq);
  return <AccordionPage content={content} />;
}
