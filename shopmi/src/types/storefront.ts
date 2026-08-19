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
  badge?: string; // "novo" | "reposto" | undefined
  color?: ProductColor; // single colour of this product (Pico = 1 colour/product)
  sizes: ProductSize[]; // available sizes (for the quick-add panel)
  variants: ProductVariant[]; // real Shopify variants (for the quick-add → cart)
  priceAmount: number; // numeric price (for the cart)
  currency: string; // e.g. "BRL"
}

export interface ProductRow {
  id: string;
  href: string; // collection link for the row
  collectionHandle: string; // Shopify collection this row renders
  products: Product[]; // live products from Shopify (empty row renders nothing)
}

/** Home page row config — which Shopify collection to render, in order. */
export interface HomeRow {
  id: string;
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
