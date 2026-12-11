import React from "react";
import Link from "next/link";
import { brand } from "@/brand";
import { getContent } from "@/lib/content";
import { defaultPages } from "@/data/policies";
import type { PolicyPageContent } from "@/types/storefront";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata = {
  title: `Contato - ${brand.name}`,
  description:
    `Entre em contato com a equipe ${brand.name}. Estamos prontos para atender você.`,
};

const contactTiles = [
  { label: "e-mail", value: brand.email, href: `mailto:${brand.email}` },
  { label: "telefone", value: brand.phone, href: brand.phoneHref },
  { label: "endereço", value: brand.address },
];

export default async function ContatoPage() {
  // Texto editável no admin (chave "page:contato")
  const content = await getContent<PolicyPageContent>("page:contato", defaultPages.contato);
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[900px] px-4 pt-10 pb-20 sm:px-6 md:pt-16 lg:px-8">
        {/* breadcrumb (about:blank: discreto, lowercase) */}
        <nav className="mb-4">
          <ol className="flex items-center gap-1.5 text-[11px] lowercase tracking-wide text-grey">
            <li>
              <Link prefetch={false} href="/" className="transition-colors hover:text-black">
                home
              </Link>
            </li>
            <li className="text-nav-border">/</li>
            <li className="text-black">contato</li>
          </ol>
        </nav>

        {/* título */}
        <h1 className="font-moderat lowercase text-3xl font-light tracking-tight text-black md:text-4xl">
          {content.title}
        </h1>
        <p className="mt-3 max-w-xl lowercase text-[13px] leading-relaxed text-grey">{content.subtitle}</p>

        {/* canais diretos */}
        <div className="mt-10 grid grid-cols-1 gap-card-gap sm:grid-cols-3">
          {contactTiles.map((tile) =>
            tile.href ? (
              <a
                key={tile.label}
                href={tile.href}
                className="flex flex-col gap-2 border border-nav-border p-5 transition-colors hover:border-black"
              >
                <span className="text-[11px] lowercase tracking-wide text-grey">{tile.label}</span>
                <span className="text-[13px] text-black">{tile.value}</span>
              </a>
            ) : (
              <div key={tile.label} className="flex flex-col gap-2 border border-nav-border p-5">
                <span className="text-[11px] lowercase tracking-wide text-grey">{tile.label}</span>
                <span className="text-[13px] text-black">{tile.value}</span>
              </div>
            )
          )}
        </div>

        {/* perguntas frequentes */}
        <div className="mt-14 flex flex-col gap-10">
          {content.categories.map((category, ci) => (
            <section key={ci}>
              <h2 className="font-moderat lowercase text-[14px] text-black">
                {category.title}
              </h2>
              <Accordion type="single" collapsible className="mt-1 w-full">
                {category.items.map((item, index) => (
                  <AccordionItem
                    key={index}
                    value={`${ci}-${index}`}
                    className="border-b border-nav-border"
                  >
                    <AccordionTrigger className="py-4 text-left text-[13px] font-normal text-black hover:no-underline hover:opacity-60">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-[13px] leading-relaxed text-grey whitespace-pre-line">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          ))}
        </div>

        {/* cta final */}
        <div className="mt-16 border-t border-nav-border pt-10 text-center">
          <p className="lowercase text-[13px] text-grey">{content.cta?.heading ?? "prefere falar diretamente conosco?"}</p>
          <a
            href={`mailto:${brand.email}`}
            className="mt-5 inline-grid h-[50px] place-items-center border border-black bg-black px-10 text-[13px] lowercase text-white transition-colors hover:bg-white hover:text-black"
          >
            enviar e-mail
          </a>
        </div>
      </div>
    </div>
  );
}
