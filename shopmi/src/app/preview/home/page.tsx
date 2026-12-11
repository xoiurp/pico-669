import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { HomeBlocks } from "@/components/ab/HomeBlocks";
import { defaultHome } from "@/data/home";
import type { HomeContent } from "@/types/storefront";

// Prévia do rascunho da home (só admin). Lê direto do banco, sem cache.
export const dynamic = "force-dynamic";

export default async function HomePreview() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/admin/signin");

  const draft = await prisma.siteContent.findUnique({ where: { key: "home:draft" } });
  const published = draft ? null : await prisma.siteContent.findUnique({ where: { key: "home" } });
  const content = ((draft ?? published)?.data as HomeContent | undefined) ?? defaultHome;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[60] flex h-8 items-center justify-center gap-3 bg-yellow-300 text-[12px] text-black">
        prévia {draft ? "do rascunho" : "da versão publicada"} — não é o site ao vivo
        <Link prefetch={false} href="/admin/conteudo/home" className="underline">voltar ao editor</Link>
      </div>
      <HomeBlocks content={content} />
    </>
  );
}
