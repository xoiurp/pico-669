// Identidade da marca: o único lugar com nome, contatos e dados da empresa.
// Logo: src/components/icons.tsx (Logo), src/app/icon.svg e public/logo.svg.
// Cores: src/app/globals.css (:root). Conteúdo da home: src/data/*.
export const brand = {
  name: "PICO", // como aparece em títulos e textos ("Termos - PICO")
  slug: "pico", // versão lowercase usada no layout (aria-labels, newsletter)
  description: "Sua loja online com os melhores produtos.",
  siteUrl: "https://pico996.com.br", // fallback quando o host não informa a URL

  instagramUrl: "https://www.instagram.com/pico.996",
  instagramHandle: "@pico.oficial",

  email: "996.pico@gmail.com",
  supportEmail: "suporte@pico.com.br",
  privacyEmail: "privacidade@pico.com.br",
  jobsEmail: "vagas@pico.com.br",
  partnersEmail: "parcerias@pico.com.br",

  phone: "(19) 99413-3851",
  phoneHref: "tel:+5519994133851",
  address: "rua major solon, 996 — cambuí, campinas - sp",
  whatsappUrl: "https://wa.me/5519994133851",
  storeHours: "ter. a sex. 10h–19h · sáb. 10h–18h", // loja física
  tradeName: "PICO SNEAKERS", // nome fantasia (CNPJ)
  legalName: "41.036.788 LUCAS LEVY RUY BATISTELA", // nome empresarial (CNPJ)
  cnpj: "41.036.788/0001-73", // vazio = não aparece no rodapé

  // Condições comerciais (rodapé e páginas de política)
  installments: 6, // parcelas sem juros
  freeShippingFrom: 499, // R$
  returnDays: 7, // dias corridos para devolução

  // ID do Pixel da Meta (vazio = sem pixel). O mesmo ID deve ser cadastrado no checkout da Yampi.
  metaPixelId: "1332798284023752",
};
