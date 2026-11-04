import { unstable_cache, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";

/**
 * Conteúdo editável pelo admin. `getContent(chave, padrao)` lê a linha da
 * tabela site_content; sem linha (ou sem banco), devolve o padrão que vive em
 * src/data/*. O resultado fica em cache até `setContent` revalidar a tag.
 * Cada gravação guarda a versão anterior em site_content_versions (reverter).
 */
const KEEP_VERSIONS = 20;

const readContent = unstable_cache(
  async (key: string) => {
    try {
      const row = await prisma.siteContent.findUnique({ where: { key } });
      return row?.data ?? null;
    } catch (error) {
      console.error(`[content] falha ao ler "${key}", usando padrão`, error);
      return null;
    }
  },
  ["site-content"],
  { tags: ["content"] },
);

export async function getContent<T>(key: string, fallback: T): Promise<T> {
  if (!process.env.DATABASE_URL) return fallback;
  const data = await readContent(key);
  return (data as T | null) ?? fallback;
}

export async function setContent(key: string, data: unknown, updatedBy?: string | null) {
  const previous = await prisma.siteContent.findUnique({ where: { key } });
  if (previous) {
    await prisma.siteContentVersion.create({
      data: { key, data: previous.data as object, savedBy: previous.updatedBy },
    });
    // ponytail: poda simples por chave; sem job de limpeza
    const old = await prisma.siteContentVersion.findMany({
      where: { key },
      orderBy: { savedAt: "desc" },
      skip: KEEP_VERSIONS,
      select: { id: true },
    });
    if (old.length) await prisma.siteContentVersion.deleteMany({ where: { id: { in: old.map((o) => o.id) } } });
  }
  const row = await prisma.siteContent.upsert({
    where: { key },
    create: { key, data: data as object, updatedBy },
    update: { data: data as object, updatedBy },
  });
  revalidateTag("content");
  return row;
}

export async function clearContent(key: string, updatedBy?: string | null) {
  const previous = await prisma.siteContent.findUnique({ where: { key } });
  if (previous) {
    await prisma.siteContentVersion.create({
      data: { key, data: previous.data as object, savedBy: previous.updatedBy },
    });
    await prisma.siteContent.delete({ where: { key } });
  }
  revalidateTag("content");
  return { key, clearedBy: updatedBy };
}

export function listVersions(key: string) {
  return prisma.siteContentVersion.findMany({
    where: { key },
    orderBy: { savedAt: "desc" },
    select: { id: true, savedAt: true, savedBy: true },
  });
}

/** Volta a chave para uma versão anterior (a atual vira uma nova versão). */
export async function restoreVersion(key: string, versionId: string, updatedBy?: string | null) {
  const version = await prisma.siteContentVersion.findFirst({ where: { id: versionId, key } });
  if (!version) throw new Error("Versão não encontrada");
  return setContent(key, version.data, updatedBy);
}
