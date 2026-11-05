import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { requireAdmin } from "@/lib/admin-auth";
import { auth } from "@/lib/auth";
import { runAssistant } from "@/lib/assistant";

export const maxDuration = 120; // várias chamadas à Claude API por pedido

// POST { messages: MessageParam[] } → { text, changes, history }
// O cliente guarda o histórico (com os blocos de ferramenta) e manda tudo de volta.
export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: { messages?: Anthropic.MessageParam[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo deve ser JSON" }, { status: 400 });
  }
  const messages = body.messages ?? [];
  if (!Array.isArray(messages) || messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "Envie ao menos uma mensagem do usuário" }, { status: 400 });
  }
  // ponytail: limite simples de contexto; conversas longas recomeçam
  if (messages.length > 60) {
    return NextResponse.json({ error: "Conversa longa demais; comece uma nova" }, { status: 413 });
  }

  try {
    const session = await auth();
    const result = await runAssistant(messages, session?.user.email);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[assistant] falha", error);
    const message = error instanceof Error ? error.message : "Falha no assistente";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
