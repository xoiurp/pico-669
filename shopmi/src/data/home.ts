import type { HomeRow, VideoBanner } from "@/types/storefront";

const img = (f: string) => `/images/${f}`;

// TODO(pico): copy de campanha (hero/banners/textSection) é placeholder até o
// cliente enviar a campanha e os assets da Pico. Traduzida no estilo lowercase:colon.
export const hero = {
  image: img("header-pico.webp"),
  heading: "nova:coleção",
  sub: "verão:26 // pico",
  cta: "comprar:agora",
  href: "/shop/camisetas",
};

export const announcements = [
  "enviamos para todo o brasil",
  "parcele em até 6x sem juros",
];

// Home page rows, in render order. Products come live from each Shopify
// collection (see getHomeProductRows); an empty collection renders nothing.
export const homeRows: HomeRow[] = [
  { id: "camisetas", href: "/shop/camisetas", collectionHandle: "camisetas" },
  { id: "shorts", href: "/shop/shorts", collectionHandle: "shorts" },
  { id: "oculos-de-sol", href: "/shop/oculos-de-sol", collectionHandle: "oculos-de-sol" },
  { id: "moletons", href: "/shop/moletons", collectionHandle: "moletons" },
  { id: "calcas", href: "/shop/calcas", collectionHandle: "calcas" },
  { id: "bones", href: "/shop/bones", collectionHandle: "bones" },
];

export const banner1: VideoBanner = {
  heading: "moletom 2.0",
  href: "/shop/moletons",
  video: "/videos/banner-1.mp4",
  poster: "/images/banner-1-poster.jpg",
};

export const banner2: VideoBanner = {
  heading: "calças",
  sub: "novos modelos para o verão:26",
  href: "/shop/calcas",
  video: "/videos/banner-2.mp4",
  poster: "/images/banner-2-poster.jpg",
};

export const banner3: VideoBanner = {
  heading: "bonés",
  sub: "os mais vendidos, por um motivo",
  href: "/shop/bones",
  video: "/videos/banner-3.mp4",
  poster: "/images/banner-3-poster.jpg",
};

export const textSection = {
  lines: [
    "apresentamos nossa coleção de verão:26",
    "novos gráficos de verão, camisas texturizadas e shorts da estação — os essenciais para completar o look.",
  ],
  cta: "comprar:agora",
  href: "/shop/produtos",
};

export const newsletter = {
  heading: "seja membro pico | receba as novidades e atualizações:",
  perks: [
    "acesso antecipado aos lançamentos",
    "convites para eventos exclusivos",
    "acompanhe seus pedidos e trocas com facilidade",
    "promoções exclusivas para membros",
  ],
  disclaimer:
    "ao se cadastrar você concorda com nossos termos & condições e política de privacidade",
};

export const nav = {
  left: [
    { label: "loja", href: "/shop/produtos" },
    { label: "novidades", href: "/shop/sale" },
    { label: "marcas", href: "/shop/destaque-barra-crew" },
    { label: "óculos", href: "/shop/oculos-de-sol" },
    { label: "camisetas", href: "/shop/camisetas", tag: "novo" },
  ],
};
