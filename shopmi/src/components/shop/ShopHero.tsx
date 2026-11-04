"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

interface ShopHeroProps {
  title?: string;
  subtitle?: string;
  breadcrumb?: {
    label: string;
    href: string;
  }[];
  backgroundImage?: string;
}

const ShopHero: React.FC<ShopHeroProps> = ({
  title = "New Collection",
  subtitle,
  breadcrumb = [
    { label: "HOME", href: "/" },
    { label: "NEW COLLECTION", href: "/shop" },
  ],
  backgroundImage,
}) => {
  return (
    <section className="w-full bg-white pt-2 md:pt-[120px]">
      {backgroundImage && (
        <div className="relative mx-auto aspect-[3/1] w-full max-w-[1196px] md:aspect-[4/1]">
          <Image src={backgroundImage} alt={title} fill priority sizes="100vw" className="object-cover" />
        </div>
      )}
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-8 pb-6 md:pt-12 md:pb-8 text-center">
        {/* Breadcrumb (discreet, lowercase) */}
        {breadcrumb && breadcrumb.length > 0 && (
          <nav className="mb-4">
            <ol className="flex items-center justify-center gap-1.5 text-[11px] lowercase tracking-wide text-grey">
              {breadcrumb.map((item, index) => (
                <li key={index} className="flex items-center">
                  {index > 0 && <span className="mr-1.5 text-nav-border">/</span>}
                  {index === breadcrumb.length - 1 ? (
                    <span className="text-black">{item.label}</span>
                  ) : (
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-black"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Title */}
        <h1 className="font-moderat lowercase text-2xl sm:text-3xl md:text-4xl font-light tracking-tight text-black">
          {title}
        </h1>

        {/* Subtitle (about:blank: lowercase, no shouting even if the source string is upper-case) */}
        {subtitle && (
          <p className="mx-auto mt-3 max-w-xl lowercase text-[12px] leading-relaxed text-grey">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
};

export default ShopHero;
