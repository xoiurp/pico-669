import Link from "next/link";
import { Instagram, Logo, WhatsApp } from "@/components/icons";
import { brand } from "@/brand";
import { footerShopLinks } from "@/data/home";

// Rodapé informativo (mesmo modelo da Outlawz): no Brasil boa parte das dúvidas é
// resolvida aqui: trocas, envio, pagamento, atendimento e dados da empresa.
const groups: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "shop", links: footerShopLinks },
  {
    title: "ajuda",
    links: [
      { label: "perguntas frequentes", href: "/faq" },
      { label: "trocas & devoluções", href: "/trocas-e-devolucoes" },
      { label: "envio & prazos", href: "/envio" },
      { label: "minha conta", href: "/dashboard" },
      { label: "contato", href: "/contato" },
    ],
  },
  {
    title: "institucional",
    links: [
      { label: "loja física", href: "/contato" },
      { label: "termos & condições", href: "/termos" },
      { label: "política de privacidade", href: "/privacidade" },
    ],
  },
];

const linkCls = "lowercase transition-opacity hover:opacity-60";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-nav-border bg-white text-[12px] text-black">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-[15px] py-[48px] md:grid-cols-4 lg:px-[30px] lg:py-[72px]">
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h3 className="font-moderat mb-4 text-[12px] text-grey">{g.title}</h3>
            <ul className="grid gap-3">
              {g.links.map((l) => (
                <li key={l.label}>
                  <Link prefetch={false} href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* atendimento + condições */}
        <div className="grid content-start gap-5 text-[13px] leading-[1.5]">
          <div>
            <h3 className="font-moderat mb-4 text-[12px] text-grey">atendimento</h3>
            <p>
              whatsapp:{" "}
              <a href={brand.whatsappUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {brand.phone}
              </a>
            </p>
            <p>
              e-mail:{" "}
              <a href={`mailto:${brand.email}`} className="underline">
                {brand.email}
              </a>
            </p>
          </div>
          <div>
            <p className="text-grey">loja física</p>
            <p>{brand.address}</p>
            <p>{brand.storeHours}</p>
          </div>
          <div className="text-grey">
            <p>pix ou cartão em até {brand.installments}x sem juros.</p>
            <p>frete grátis acima de R${brand.freeShippingFrom}.</p>
          </div>
        </div>
      </div>

      {/* barra final: redes, logo e dados da empresa */}
      <div className="border-t border-nav-border">
        <div className="mx-auto grid max-w-[1400px] justify-items-center gap-4 px-[15px] py-8 text-center lg:px-[30px]">
          <div className="flex items-center gap-6">
            <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="instagram" className={linkCls}>
              <Instagram className="h-[14px] w-[14px]" />
            </a>
            <a href={brand.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="whatsapp" className={linkCls}>
              <WhatsApp className="h-[14px] w-[14px]" />
            </a>
          </div>
          <Logo role="img" aria-label={brand.slug} className="h-4 w-auto" />
          <p className="text-[11px] text-grey">
            © {new Date().getFullYear()} {brand.tradeName} · {brand.legalName}
            {brand.cnpj && ` · CNPJ ${brand.cnpj}`} · campinas - sp
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
