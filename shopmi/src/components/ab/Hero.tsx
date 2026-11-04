import Image from "next/image";
import Link from "next/link";

export interface HeroContent {
  image: string;
  mobileImage?: string; // retrato para o mobile; sem ela usa a imagem desktop
  heading: string;
  sub: string;
  cta: string;
  href: string;
}

// Mobile-only portrait hero (fixed behind the content for the scroll-reveal effect)
const MOBILE_HERO = "/images/hero-mobile.webp";

function HeroOverlay({ hero }: { hero: HeroContent }) {
  return (
    <div className="absolute inset-x-0 bottom-0 flex flex-col items-stretch gap-4 px-[30px] pb-[30px] text-white lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="font-moderat text-[28px] leading-[1.1] tracking-[-0.01em]">
          {hero.heading}
        </h1>
        <p className="font-moderat text-[17px] leading-[1.17] tracking-[-0.02em]">
          {hero.sub}
        </p>
      </div>
      <Link
        href={hero.href}
        className="grid h-10 place-items-center border border-white bg-white/20 px-[30px] text-[14px] transition-colors duration-75 hover:bg-white hover:text-black lg:w-[372px]"
      >
        {hero.cta}
      </Link>
    </div>
  );
}

/**
 * Single `data-hero` wrapper (in-flow on both viewports, so the header's
 * IntersectionObserver works in either case).
 * - Mobile: the image is `position: fixed` behind the page; the in-flow spacer
 *   reserves its height so the content (wrapped in a z-10 white layer on the
 *   home page) scrolls up over the fixed hero — the "scroll → fixed" effect.
 * - Desktop: a normal in-flow hero (unchanged), pulled under the sticky bar.
 */
export function Hero({ hero }: { hero: HeroContent }) {
  return (
    <div data-hero className="relative md:-mt-[85px]">
      {/* MOBILE: fixed image + in-flow spacer */}
      <div className="h-[90vh] md:hidden">
        <div className="fixed inset-x-0 top-0 z-0 h-[90vh]">
          <Image
            src={hero.mobileImage || MOBILE_HERO}
            alt={hero.heading}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <HeroOverlay hero={hero} />
        </div>
      </div>

      {/* DESKTOP: in-flow hero */}
      <section className="relative hidden aspect-[16/10] w-full md:block lg:aspect-[1196/583]">
        <Image
          src={hero.image}
          alt={hero.heading}
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <HeroOverlay hero={hero} />
      </section>
    </div>
  );
}
