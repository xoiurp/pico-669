import Link from "next/link";
import type { VideoBanner as VideoBannerType } from "@/types/storefront";

export function VideoBanner({ banner }: { banner: VideoBannerType }) {
  return (
    <Link prefetch={false}
      href={banner.href}
      className="relative block aspect-[369/449] w-full overflow-hidden lg:aspect-[1206/562]"
    >
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={banner.video}
        poster={banner.poster}
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center text-white">
        <h2 className="font-moderat text-[28px] leading-[1.1] tracking-[-0.01em]">
          {banner.heading}
        </h2>
        {banner.sub && <p className="text-[14px]">{banner.sub}</p>}
      </div>
    </Link>
  );
}
