// Chamadas do editor de conteúdo às rotas /api/admin/content e /api/admin/upload.

export async function loadContent<T>(key: string): Promise<T | null> {
  const res = await fetch(`/api/admin/content/${key}`);
  if (!res.ok) throw new Error(`Falha ao carregar ${key}`);
  const json = await res.json();
  return (json.data as T | null) ?? null;
}

export async function saveContent(key: string, content: unknown) {
  const res = await fetch(`/api/admin/content/${key}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(content),
  });
  if (!res.ok) throw new Error((await res.json()).error ?? `Falha ao salvar ${key}`);
}

export async function deleteContent(key: string) {
  await fetch(`/api/admin/content/${key}`, { method: "DELETE" });
}

export async function uploadMedia(file: File): Promise<{ url: string; poster?: string }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Falha no upload");
  if (!json.url) throw new Error("A Shopify ainda está processando o arquivo; tente de novo em instantes");
  return json;
}

export type CollectionOption = { title: string; handle: string };

export async function loadCollections(): Promise<CollectionOption[]> {
  try {
    const j = await (await fetch("/api/admin/collections")).json();
    return (j.collections ?? []).map((c: CollectionOption) => ({ title: c.title, handle: c.handle }));
  } catch {
    return [];
  }
}
