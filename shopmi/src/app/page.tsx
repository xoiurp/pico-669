import { Hero } from "@/components/ab/Hero";
import { ProductRow } from "@/components/ab/ProductRow";
import { TextSection } from "@/components/ab/TextSection";
import { VideoBanner } from "@/components/ab/VideoBanner";
import { NewsletterSignup } from "@/components/ab/NewsletterSignup";
import { hero, banner1, banner2, banner3, textSection, newsletter } from "@/data/home";
import { getHomeProductRows } from "@/lib/products";

export default async function Home() {
  const rows = await getHomeProductRows();

  return (
    <main>
      <Hero hero={hero} />
      {/* content scrolls up over the fixed mobile hero (z-10 white layer) */}
      <div className="relative z-10 bg-white">
        <ProductRow row={rows[0]} />
        <TextSection textSection={textSection} />
        <ProductRow row={rows[1]} />
        <ProductRow row={rows[2]} />
        <VideoBanner banner={banner1} />
        <ProductRow row={rows[3]} />
        <VideoBanner banner={banner2} />
        <ProductRow row={rows[4]} />
        <VideoBanner banner={banner3} />
        <ProductRow row={rows[5]} />
        <NewsletterSignup newsletter={newsletter} />
      </div>
    </main>
  );
}
