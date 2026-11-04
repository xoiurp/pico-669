import { HomeBlocks } from "@/components/ab/HomeBlocks";
import { getContent } from "@/lib/content";
import { defaultHome } from "@/data/home";
import type { HomeContent } from "@/types/storefront";

export default async function Home() {
  // Blocos publicados pelo admin (tabela site_content); sem publicação, o padrão do código.
  const content = await getContent<HomeContent>("home", defaultHome);
  return <HomeBlocks content={content} />;
}
