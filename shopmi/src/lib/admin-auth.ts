import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Guarda das rotas /api/admin/*: devolve uma resposta 401/403 quando a sessão
 * não é de ADMIN, ou null quando pode seguir. Uso:
 *   const denied = await requireAdmin(); if (denied) return denied;
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Acesso restrito a administradores" }, { status: 403 });
  }
  return null;
}
