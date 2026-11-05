export interface ProductColor {
  name: string; // Shopify color option value, e.g. "Off-white"
  hex: string; // resolved swatch colour
}

export interface ProductSize {
  value: string; // e.g. "M", "G", "Único"
  available: boolean;
}

/** Real Shopify variant, carried so the quick-add builds a checkout-valid CartItem. */
export interface ProductVariant {
  id: string; // Shopify variant GID — what the cart/Yampi checkout needs
  size?: string; // size option value, if the product has a size option
  available: boolean;
  priceAmount: number;
  currency: string;
  compareAtPrice?: { amount: string; currencyCode: string } | null;
  selectedOptions: { name: string; value: string }[];
}

export interface Product {
  id: string; // Shopify product GID
  name: string;
  price: string; // e.g. "R$199"
  compareAtPrice?: string; // formatted "original" price when on sale (strikethrough)
  slug: string; // /product/<handle>
  handle: string; // Shopify handle (for cart + quick actions)
  image: string; // primary image (public path)
  hoverImage: string; // swap-on-hover image (public path)
  images: string[]; // all product photos (card carousel)
  badge?: string; // "novo" | "reposto" | undefined
  color?: ProductColor; // single colour of this product (1 colour per product)
  sizes: ProductSize[]; // available sizes (for the quick-add panel)
  variants: ProductVariant[]; // real Shopify variants (for the quick-add → cart)
  priceAmount: number; // numeric price (for the cart)
  currency: string; // e.g. "BRL"
}

/** Cabeçalho de uma vitrine da home: título, texto corrido e botão para a coleção. */
export interface RowIntro {
  title: string;
  text: string;
  cta: string;
}

export interface ProductRow {
  id: string;
  intro?: RowIntro;
  image?: string; // foto da seção (local ou imagem da coleção na Shopify), acima do trilho
  imageMobile?: string; // banner exclusivo do mobile (sem ele, o mobile usa image)
  href: string; // collection link for the row
  collectionHandle: string; // Shopify collection this row renders
  products: Product[]; // live products from Shopify (empty row renders nothing)
}

/** Home page row config — which Shopify collection to render, in order. */
export interface HomeRow {
  id: string;
  intro?: RowIntro;
  sectionImage?: false | string; // false = sem foto; caminho = foto local no lugar da imagem da coleção
  sectionImageMobile?: string; // banner exclusivo do mobile (1080×1314); desktop usa sectionImage (1920×853)
  href: string;
  collectionHandle: string;
}

export interface VideoBanner {
  heading: string;
  sub?: string;
  href: string;
  video: string; // public path
  poster: string; // public path
}

// ---------------------------------------------------------------------------
// Home editável (admin → tabela site_content, chave "home"). Cada bloco é uma
// seção da home em ordem de renderização; `enabled: false` esconde sem apagar.
// ---------------------------------------------------------------------------
interface BlockBase {
  id: string; // estável, gerado no editor (reordenação e chaves do React)
  enabled: boolean;
}

export type HomeBlock =
  | (BlockBase & {
      type: "hero";
      image: string; // desktop (ou poster do vídeo)
      mobileImage?: string; // retrato (cai no desktop quando vazio)
      video?: string; // mp4 desktop (opcional: com vídeo a imagem vira poster)
      videoMobile?: string; // mp4 mobile
      heading: string;
      sub: string;
      cta: string;
      href: string;
    })
  | (BlockBase & {
      type: "products";
      collectionHandle: string;
      href: string;
      intro?: RowIntro; // título + texto + botão acima da foto
      sectionImage?: string; // vazio = imagem da coleção na Shopify
      sectionImageMobile?: string;
      noImage?: boolean; // true = sem foto na seção
    })
  | (BlockBase & { type: "text"; lines: string[]; cta: string; href: string })
  | (BlockBase & { type: "video"; heading: string; sub?: string; href: string; video: string; poster: string })
  | (BlockBase & { type: "newsletter"; heading: string; perks: string[]; disclaimer: string })
  | (BlockBase & { type: "store" }); // loja física: textos em src/data/home.ts (store)

export type HomeBlockType = HomeBlock["type"];

export interface HomeContent {
  blocks: HomeBlock[];
}

// ---------------------------------------------------------------------------
// Navegação editável (chave "header") e barra de marcas (chave "brands").
// ---------------------------------------------------------------------------
export interface NavItem {
  label: string;
  href: string;
  tag?: string; // ex.: "novo"
}

export type MegaMenuLink = { label: string; href: string };
export type MegaMenuConfig =
  | { type: "links"; columns: { title: string; links: MegaMenuLink[] }[]; featuredHandles: string[] }
  | { type: "products"; collectionHandle: string; viewAllHref: string; fallbackNewest?: boolean }
  | { type: "brands"; brands: { label: string; href: string; logo?: string }[] };

export interface HeaderContent {
  announcements: string[];
  announcementHref: string;
  nav: NavItem[]; // desktop
  mobileNav: NavItem[]; // gaveta mobile
  megaMenus: Record<string, MegaMenuConfig>; // chave = label do item
}

export interface Brand {
  label: string;
  handle: string; // Shopify collection handle
}

export interface BrandsContent {
  brands: Brand[];
}

// ---------------------------------------------------------------------------
// Página de coleção editável (chave "collection:<handle>"). Tudo opcional:
// campo vazio = usa o que vem da Shopify.
// ---------------------------------------------------------------------------
export interface CollectionContent {
  title?: string; // sobrescreve o título da Shopify
  subtitle?: string; // texto abaixo do título (padrão: descrição da Shopify)
  cover?: string; // imagem de capa acima do título
  body?: string; // texto corrido abaixo da grade (SEO), quebras de linha = parágrafos
  defaultSort?: string; // valor de ShopSortSelect quando a URL não traz ?sort
  seoTitle?: string;
  seoDescription?: string;
}

// ---------------------------------------------------------------------------
// Páginas institucionais (faq, contato, termos, privacidade): chave "page:<slug>".
// ---------------------------------------------------------------------------
export interface PolicyPageContent {
  title: string;
  subtitle: string;
  categories: { title: string; items: { question: string; answer: string }[] }[];
  cta?: { heading: string; text: string }; // bloco final "fale conosco"
}

// ---------------------------------------------------------------------------
// Ajustes gerais do site (chave "settings"): botão de WhatsApp e cores da marca.
// Tudo opcional: ausente = padrão do código (src/data/settings.ts / globals.css).
// ---------------------------------------------------------------------------
export interface SiteSettings {
  whatsapp?: {
    enabled: boolean;
    number: string; // só dígitos com DDI, ex.: 5519994133851
    message?: string; // texto inicial da conversa
    position?: "right" | "left";
  };
  colors?: Partial<Record<ThemeColorKey, string>>; // hex, ex.: "#1a1a1a"
}

/** Variáveis CSS de cor em globals.css (:root) que o admin pode sobrescrever. */
export const THEME_COLOR_KEYS = [
  "background",
  "foreground",
  "brand-dark",
  "brand-text",
  "brand-text-light",
  "brand-border",
  "brand-bg-subtle",
  "grey",
  "placeholder",
  "announcement",
  "nav-border",
] as const;
export type ThemeColorKey = (typeof THEME_COLOR_KEYS)[number];
