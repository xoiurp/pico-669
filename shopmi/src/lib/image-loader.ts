/**
 * Custom Image Loader para Next.js.
 *
 * - NEXT_PUBLIC_WORKER_URL definido: roteia pelo worker de imagens (Cloudflare)
 *   em `${WORKER_URL}/_img?url=...&w=...&q=...`.
 * - Sem worker: imagens da Shopify usam o resize nativo do CDN (?width=);
 *   o resto (imagens locais em /public) é servido como está.
 */

interface ImageLoaderProps {
  src: string;
  width: number;
  quality?: number;
}

export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  const workerUrl = process.env.NEXT_PUBLIC_WORKER_URL || '';

  if (workerUrl) {
    const absolute = src.startsWith('/') ? `${process.env.NEXT_PUBLIC_SITE_URL || ''}${src}` : src;
    const params = new URLSearchParams({
      url: absolute,
      w: width.toString(),
      q: (quality || 85).toString(),
      f: 'auto',
      fit: 'scale-down',
    });
    return `${workerUrl}/_img?${params.toString()}`;
  }

  if (src.includes('cdn.shopify.com') || src.includes('.myshopify.com')) {
    try {
      const url = new URL(src);
      url.searchParams.set('width', width.toString());
      return url.toString();
    } catch {
      return src;
    }
  }

  // Next exige que o loader use `width`; para arquivos locais é inofensivo.
  return src.startsWith('/') ? `${src}?w=${width}` : src;
}
