import Link from "next/link";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { PolicyPageContent } from "@/types/storefront";

/** Layout em acordeão das páginas faq, termos e privacidade (trocas/envio usam PolicyPage): título, acordeões por categoria e CTA. */
export function AccordionPage({ content }: { content: PolicyPageContent }) {
  return (
    <div className="min-h-screen bg-white">
      <section className="relative w-full bg-brand-bg-subtle pt-[120px] md:pt-[140px] pb-12 md:pb-16">
        <div className="text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
          <nav className="mb-6">
            <ol className="flex items-center justify-center gap-2 text-[11px] sm:text-xs tracking-[0.15em] text-brand-text">
              <li>
                <Link prefetch={false} href="/" className="hover:text-brand-dark transition-colors uppercase">
                  Home
                </Link>
              </li>
              <li className="text-[#ccc]">/</li>
              <li className="text-brand-dark font-medium uppercase">{content.title}</li>
            </ol>
          </nav>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-light text-brand-dark tracking-wide mb-6">{content.title}</h1>
          {content.subtitle && (
            <p className="text-sm sm:text-base text-brand-text max-w-2xl mx-auto leading-relaxed font-light">{content.subtitle}</p>
          )}
        </div>
      </section>

      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="space-y-12 sm:space-y-16">
          {content.categories.map((category, ci) => (
            <section key={ci}>
              <h2 className="text-2xl sm:text-3xl font-light text-brand-dark mb-6 sm:mb-8">{category.title}</h2>
              <Accordion type="single" collapsible className="w-full">
                {category.items.map((item, index) => (
                  <AccordionItem key={index} value={`${ci}-${index}`} className="border-b border-brand-border last:border-b-0">
                    <AccordionTrigger className="text-sm sm:text-base font-medium text-brand-dark hover:no-underline py-5 sm:py-6 text-left">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-brand-text leading-relaxed whitespace-pre-line">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          ))}
        </div>

        {content.cta?.heading && (
          <div className="mt-16 sm:mt-20 pt-12 border-t border-brand-border text-center">
            <h3 className="text-xl sm:text-2xl font-light text-brand-dark mb-3">{content.cta.heading}</h3>
            {content.cta.text && <p className="text-sm text-brand-text mb-8 max-w-md mx-auto">{content.cta.text}</p>}
            <Link prefetch={false}
              href="/contato"
              className="inline-block bg-brand-dark text-white py-3.5 px-10 text-xs tracking-[0.15em] uppercase font-medium hover:bg-black transition-colors"
            >
              Fale conosco
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
