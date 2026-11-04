import { brand } from "@/brand";
import { AccordionPage } from "@/components/AccordionPage";
import { getContent } from "@/lib/content";
import { defaultPages } from "@/data/policies";
import type { PolicyPageContent } from "@/types/storefront";

export const metadata = {
  title: `Política de Privacidade - ${brand.name}`,
  description: `Saiba como coletamos, utilizamos e protegemos suas informações pessoais.`,
};

// Texto editável no admin (chave "page:privacidade"); sem publicação, o padrão de src/data/policies.ts.
export default async function Page() {
  const content = await getContent<PolicyPageContent>("page:privacidade", defaultPages.privacidade);
  return <AccordionPage content={content} />;
}
