import Image from "next/image";
import Link from "next/link";

export interface HeroContent {
  image: string; // desktop (ou poster do vídeo desktop)
  mobileImage?: string; // retrato para o mobile (ou poster do vídeo mobile); sem ela usa a desktop
  video?: string; // mp4 desktop; com vídeo, a imagem vira poster
  videoMobile?: string; // mp4 mobile; sem ele usa o desktop
  heading: string;
  sub: string;
  cta: string;
  href: string;
}

// Vídeo mudo em loop (autoplay exige muted + playsInline no iOS). O `media` do <source>
// faz cada viewport baixar só o seu vídeo, mesmo com os dois elementos no DOM.
function HeroVideo({ src, poster, media, label, className }: { src: string; poster: string; media: string; label: string; className: string }) {
  return (
    <video poster={poster} autoPlay muted loop playsInline preload="auto" aria-label={label} className={`absolute inset-0 h-full w-full object-cover ${className}`}>
      <source src={src} media={media} type="video/mp4" />
    </video>
  );
}

function HeroMedia({ hero, mobile }: { hero: HeroContent; mobile: boolean }) {
  const image = mobile ? hero.mobileImage || hero.image : hero.image;
  const video = mobile ? hero.videoMobile || hero.video : hero.video;
  if (video) {
    return <HeroVideo src={video} poster={image} media={mobile ? "(max-width: 767px)" : "(min-width: 768px)"} label={hero.heading} className={mobile ? "" : "-z-10"} />;
  }
  return <Image src={image} alt={hero.heading} fill priority sizes="100vw" className={`object-cover ${mobile ? "" : "-z-10"}`} />;
}

function HeroOverlay({ hero }: { hero: HeroContent }) {
  return (
    <div className="absolute inset-x-0 bottom-0 flex flex-col items-stretch gap-4 px-[30px] pb-[30px] text-white lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="font-moderat text-[28px] leading-[1.1] tracking-[-0.01em]">{hero.heading}</h1>
        <p className="font-moderat text-[17px] leading-[1.17] tracking-[-0.02em]">{hero.sub}</p>
      </div>
      <Link prefetch={false}
        href={hero.href}
        className="btn grid h-10 place-items-center border border-white bg-white/20 px-[30px] text-[14px] transition-colors duration-75 hover:bg-white hover:text-black lg:w-[372px]"
      >
        {hero.cta}
      </Link>
    </div>
  );
}

/**
 * Single `data-hero` wrapper (in-flow on both viewports, so the header's
 * IntersectionObserver works in either case).
 * - Mobile: the media is `position: fixed` behind the page; the in-flow spacer
 *   reserves its height so the content (wrapped in a z-10 white layer on the
 *   home page) scrolls up over the fixed hero — the "scroll → fixed" effect.
 * - Desktop: a normal in-flow hero, pulled under the sticky bar.
 */
export function Hero({ hero }: { hero: HeroContent }) {
  return (
    <div data-hero className="relative -mt-[85px]">
      {/* MOBILE: começa sob o header, 90% da altura da tela; svh não pula quando a barra do navegador some */}
      <div className="h-[90svh] md:hidden">
        <div className="fixed inset-x-0 top-0 z-0 h-[90svh]">
          <HeroMedia hero={hero} mobile />
          <HeroOverlay hero={hero} />
        </div>
      </div>

      {/* DESKTOP: in-flow hero */}
      <section className="relative hidden aspect-[16/10] w-full md:block lg:aspect-[1196/583]">
        <HeroMedia hero={hero} mobile={false} />
        <HeroOverlay hero={hero} />
      </section>
    </div>
  );
}
