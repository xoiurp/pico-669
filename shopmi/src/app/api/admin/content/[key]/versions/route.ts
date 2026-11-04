import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { auth } from "@/lib/auth";
import { listVersions, restoreVersion } from "@/lib/content";

type Params = { params: { key: string } };

// GET: versões anteriores da chave (mais recente primeiro)
export async function GET(_request: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({ key: params.key, versions: await listVersions(params.key) });
}

// POST { versionId }: restaura a versão (a atual vira uma nova versão)
export async function POST(request: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { versionId } = (await request.json().catch(() => ({}))) as { versionId?: string };
  if (!versionId) return NextResponse.json({ error: "versionId obrigatório" }, { status: 400 });
  try {
    const session = await auth();
    const row = await restoreVersion(params.key, versionId, session?.user.email);
    return NextResponse.json({ key: row.key, updatedAt: row.updatedAt });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Falha ao restaurar" }, { status: 404 });
  }
}
