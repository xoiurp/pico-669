import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { clearContent, setContent } from "@/lib/content";

type Params = { params: { key: string } };

const KEY_RE = /^[a-z0-9:_-]{1,80}$/;

// GET: conteúdo salvo (data: null quando a área ainda usa o padrão do código)
export async function GET(_request: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const row = await prisma.siteContent.findUnique({ where: { key: params.key } });
  return NextResponse.json({
    key: params.key,
    data: row?.data ?? null,
    updatedAt: row?.updatedAt ?? null,
    updatedBy: row?.updatedBy ?? null,
  });
}

// PUT: salva o JSON da área e revalida as páginas que o usam
export async function PUT(request: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (!KEY_RE.test(params.key)) {
    return NextResponse.json({ error: "Chave inválida" }, { status: 400 });
  }
  let data: unknown;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo deve ser JSON" }, { status: 400 });
  }
  if (data === null || typeof data !== "object") {
    return NextResponse.json({ error: "Conteúdo deve ser um objeto ou lista" }, { status: 400 });
  }
  try {
    const session = await auth();
    const row = await setContent(params.key, data, session?.user.email);
    return NextResponse.json({ key: row.key, updatedAt: row.updatedAt });
  } catch (error) {
    // ex.: timeout do pool de conexões do banco; devolve JSON para o editor mostrar
    console.error(`[content] falha ao salvar "${params.key}"`, error);
    return NextResponse.json({ error: "Falha ao salvar no banco; tente de novo" }, { status: 500 });
  }
}

// DELETE: volta a área para o padrão do código
export async function DELETE(_request: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const session = await auth();
  await clearContent(params.key, session?.user.email);
  return NextResponse.json({ key: params.key, data: null });
}
