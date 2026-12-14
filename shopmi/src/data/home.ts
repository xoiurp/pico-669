import type { HeaderContent, HomeRow, MegaMenuConfig, VideoBanner } from "@/types/storefront";
export type { MegaMenuConfig, MegaMenuLink } from "@/types/storefront";
import { brand } from "@/brand";

const img = (f: string) => `/images/${f}`;

// TODO(pico): copy de campanha (hero/banners/textSection) é placeholder até o
// cliente enviar a campanha e os assets da Pico. Traduzida no estilo lowercase:colon.
export const hero = {
  image: img("hero.webp"),
  heading: "nova:coleção",
  sub: `verão:26 // ${brand.slug}`,
  cta: "comprar:agora",
  href: "/shop/camisetas",
};

export const announcementHref = "/shop/camisetas";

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
  heading: `seja membro ${brand.slug} | receba as novidades e atualizações:`,
  perks: [
    "acesso antecipado aos lançamentos",
    "convites para eventos exclusivos",
    "acompanhe seus pedidos e trocas com facilidade",
    "promoções exclusivas para membros",
  ],
  disclaimer:
    "ao se cadastrar você concorda com nossos termos & condições e política de privacidade",
};

// Coluna "shop" do rodapé (as colunas de ajuda e institucional são fixas no Footer).
export const footerShopLinks = [
  { label: "ver tudo", href: "/shop/produtos" },
  { label: "camisetas", href: "/shop/camisetas" },
  { label: "camisas", href: "/shop/camisas" },
  { label: "moletons", href: "/shop/moletons" },
  { label: "calças", href: "/shop/calcas" },
  { label: "shorts", href: "/shop/shorts" },
  { label: "óculos de sol", href: "/shop/oculos-de-sol" },
  { label: "sale", href: "/shop/sale" },
];

// Loja física (bloco opcional da home; o endereço vem de brand.address).
export const store = {
  label: "loja física",
  title: `${brand.name} Campinas`,
  text: ["Venha conhecer nossas peças de perto."],
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(brand.address)}`,
  hours: [
    { days: "ter. a sex.", time: "10:00 - 19:00" },
    { days: "sáb.", time: "10:00 - 18:00" },
  ],
  image: img("loja.webp"),
};

// Nome exibido no lugar do título da coleção na Shopify (mega menu e filtro). Vazio = título da Shopify.
export const collectionLabels: Record<string, string> = {};

// Grupos do filtro das páginas /shop: handles das coleções da Shopify, na ordem exibida.
export const shopFilterGroups: { title: string; handles: string[]; bold?: string[] }[] = [
  { title: "categorias", handles: ["camisetas", "camisas", "moletons", "jaquetas", "calcas", "shorts", "bones", "oculos-de-sol", "acessorios"] },
  { title: "coleções", handles: ["sale", "colecionaveis"], bold: ["sale"] },
];

export const nav = {
  left: [
    { label: "loja", href: "/shop/produtos" },
    { label: "novidades", href: "/shop/sale" },
    { label: "marcas", href: "/shop/destaque-barra-crew" },
    { label: "óculos", href: "/shop/oculos-de-sol" },
    { label: "camisetas", href: "/shop/camisetas", tag: "novo" },
  ],
};

// Drawer mobile: lista enxuta — só loja, novidades, sale e marcas. Itens com
// mega menu (megaMenus[label]) viram acordeão; os demais são link direto.
export const mobileNav: { label: string; href: string; tag?: string }[] = [
  { label: "loja", href: "/shop/produtos" },
  { label: "novidades", href: "/shop/sale" },
  { label: "sale", href: "/shop/sale" },
  { label: "marcas", href: "/shop/destaque-barra-crew" },
];

// Mega menus (desktop): one config per nav item, keyed by the nav label.
// "links" = link columns + featured collection image; "products" = a one-row
// grid pulled live from a collection (fallbackNewest uses the store's latest
// products while the collection doesn't exist yet); "brands" = brand tiles
// (drop logo files into /public/brands and fill `logo` to replace the text).
// Only collections that currently hold products are linked — empty ones show
// the shopper a blank page.

const lojaMegaMenu = {
  columns: [
    {
      title: "ver tudo",
      links: [{ label: "todos os produtos", href: "/shop/produtos" }],
    },
    {
      title: "vestuário",
      links: [
        { label: "ver vestuário", href: "/shop/vestuario" },
        { label: "camisetas", href: "/shop/camisetas" },
        { label: "camisas", href: "/shop/camisas" },
        { label: "moletons", href: "/shop/moletons" },
        { label: "jaquetas", href: "/shop/jaquetas" },
        { label: "calças", href: "/shop/calcas" },
        { label: "shorts", href: "/shop/shorts" },
      ],
    },
    {
      title: "acessórios",
      links: [
        { label: "ver acessórios", href: "/shop/acessorios" },
        { label: "bonés", href: "/shop/bones" },
        { label: "óculos de sol", href: "/shop/oculos-de-sol" },
        { label: "cuecas", href: "/shop/cuecas" },
        { label: "bags", href: "/shop/bag" },
      ],
    },
    {
      title: "tênis",
      links: [{ label: "ver tênis", href: "/shop/tenis" }],
    },
    {
      title: "marcas",
      links: [
        { label: "deus ex machina", href: "/shop/deus-ex-machina" },
        { label: "barra crew", href: "/shop/barra-crew" },
        { label: "singa", href: "/shop/singa" },
        { label: "bolovo", href: "/shop/bolovo" },
        { label: "aphase", href: "/shop/aphase" },
        { label: "class", href: "/shop/destaque-class" },
        { label: "evoke", href: "/shop/evoke" },
      ],
    },
  ],
  // First handle that resolves to a collection with an image is shown.
  featuredHandles: ["destaque-deus-ex-machina", "camisetas"],
};

export const megaMenus: Record<string, MegaMenuConfig> = {
  loja: { type: "links", ...lojaMegaMenu },
  // "new-in" ainda não existe na Shopify: enquanto isso o painel mostra os
  // produtos mais recentes da loja; criada a coleção, ela assume sozinha.
  novidades: {
    type: "products",
    collectionHandle: "new-in",
    viewAllHref: "/shop/sale",
    fallbackNewest: true,
  },
  marcas: {
    type: "brands",
    brands: [
      { label: "deus ex machina", href: "/shop/deus-ex-machina" },
      { label: "singa", href: "/shop/singa" },
      { label: "aphase", href: "/shop/aphase" },
      { label: "evoke", href: "/shop/evoke" },
      { label: "bolovo", href: "/shop/bolovo" },
      { label: "barra crew", href: "/shop/destaque-barra-crew" },
      { label: "class", href: "/shop/destaque-class" },
    ],
  },
  "óculos": {
    type: "products",
    collectionHandle: "oculos-de-sol",
    viewAllHref: "/shop/oculos-de-sol",
  },
  camisetas: {
    type: "products",
    collectionHandle: "camisetas",
    viewAllHref: "/shop/camisetas",
  },
};

// ---------------------------------------------------------------------------
// Home em blocos (padrão quando o admin ainda não publicou nada na tabela
// site_content). Mesma ordem que a home tinha em código.
// ---------------------------------------------------------------------------
import type { HomeBlock, HomeContent } from "@/types/storefront";

const productsBlock = (row: HomeRow): HomeBlock => ({
  id: `products-${row.id}`,
  type: "products",
  enabled: true,
  collectionHandle: row.collectionHandle,
  href: row.href,
});
const videoBlock = (id: string, b: VideoBanner): HomeBlock => ({ id, type: "video", enabled: true, ...b });

export const defaultHome: HomeContent = {
  blocks: [
    { id: "hero", type: "hero", enabled: true, mobileImage: img("hero-mobile.webp"), ...hero },
    productsBlock(homeRows[0]),
    { id: "text", type: "text", enabled: true, ...textSection },
    productsBlock(homeRows[1]),
    productsBlock(homeRows[2]),
    videoBlock("video-1", banner1),
    productsBlock(homeRows[3]),
    videoBlock("video-2", banner2),
    productsBlock(homeRows[4]),
    videoBlock("video-3", banner3),
    productsBlock(homeRows[5]),
    { id: "newsletter", type: "newsletter", enabled: true, ...newsletter },
  ],
};

// Navegação em uma peça só (padrão da chave "header" na tabela site_content).
export const defaultHeader: HeaderContent = {
  announcements,
  announcementHref,
  nav: nav.left,
  mobileNav,
  megaMenus,
};
