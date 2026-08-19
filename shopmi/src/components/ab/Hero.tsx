import Image from "next/image";
import Link from "next/link";

export interface HeroContent {
  image: string;
  heading: string;
  sub: string;
  cta: string;
  href: string;
}

export function Hero({ hero }: { hero: HeroContent }) {
  return (
    <section
      data-hero
      className="relative -mt-[85px] aspect-[4/5] w-full sm:aspect-[16/10] lg:aspect-[1196/583]"
    >
      <Image
        src={hero.image}
        alt={hero.heading}
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />

      {/* bottom content */}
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
    </section>
  );
}
