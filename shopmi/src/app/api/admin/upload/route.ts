import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { uploadFile } from "@/lib/shopify-files";

const MAX_BYTES = 100 * 1024 * 1024; // vídeos de banner; imagens ficam bem abaixo

// POST multipart (campo "file", opcional "alt"): envia para a Shopify Files e
// devolve { id, kind, url, width, height, poster }.
export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Envie um arquivo no campo "file"' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Arquivo acima de 100 MB" }, { status: 413 });
  }
  if (!/^(image|video)\//.test(file.type)) {
    return NextResponse.json({ error: "Só imagens e vídeos" }, { status: 415 });
  }

  try {
    const result = await uploadFile(file, String(form.get("alt") ?? ""));
    return NextResponse.json(result);
  } catch (error) {
    console.error("[upload] falha", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Falha no upload" },
      { status: 502 },
    );
  }
}
