"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Button } from "@/components/ui/button";
import { PAGE_SLUGS, defaultPages, type PageSlug } from "@/data/policies";
import type { PolicyPageContent } from "@/types/storefront";
import { deleteContent, loadContent, saveContent } from "./api";
import { Field, Notice, SortableRow, TextField, inputCls } from "./fields";
import VersionHistory from "./VersionHistory";

type Category = PolicyPageContent["categories"][number] & { id: string };
const newId = () => Math.random().toString(36).slice(2, 8);
const withIds = (c: PolicyPageContent) => ({ ...c, categories: c.categories.map((cat) => ({ ...cat, id: newId() })) });
const stripIds = (cats: Category[]) => cats.map(({ id: _id, ...cat }) => cat);

const LABELS: Record<PageSlug, string> = { faq: "FAQ", contato: "contato", termos: "termos e condições", privacidade: "política de privacidade" };

/** Edita faq, contato, termos e privacidade: título, subtítulo, categorias com perguntas e respostas, CTA. */
export default function PagesEditor() {
  const [slug, setSlug] = useState<PageSlug>("faq");
  const [page, setPage] = useState<(Omit<PolicyPageContent, "categories"> & { categories: Category[] }) | null>(null);
  const [source, setSource] = useState<"publicado" | "padrão do código">("padrão do código");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [refresh, setRefresh] = useState(0);

  const key = `page:${slug}`;

  const load = async () => {
    try {
      const c = await loadContent<PolicyPageContent>(key);
      setPage(withIds(c ?? defaultPages[slug]));
      setSource(c ? "publicado" : "padrão do código");
      setDirty(false);
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Falha ao carregar" });
      setPage(withIds(defaultPages[slug]));
    }
  };

  useEffect(() => {
    setPage(null);
    setMsg(null);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  if (!page) return <p className="p-6 text-sm text-gray-500">carregando...</p>;

  const update = (next: Partial<typeof page>) => {
    setPage({ ...page, ...next });
    setDirty(true);
  };
  const setCat = (i: number, cat: Category) => update({ categories: page.categories.map((c, j) => (j === i ? cat : c)) });

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ kind: "ok", text: ok });
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Falha" });
    } finally {
      setBusy(false);
    }
  };

  const publish = () =>
    run(async () => {
      if (!window.confirm(`Publicar a página "${LABELS[slug]}" no site ao vivo?`)) return;
      const content: PolicyPageContent = { ...page, categories: stripIds(page.categories) };
      await saveContent(key, content);
      setSource("publicado");
      setDirty(false);
      setRefresh((n) => n + 1);
    }, "página publicada");

  const reset = () =>
    run(async () => {
      if (!window.confirm("Voltar esta página para o texto padrão do código? O publicado vai para o histórico.")) return;
      await deleteContent(key);
      await load();
      setRefresh((n) => n + 1);
    }, "padrão do código restaurado");

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-xl font-bold text-gray-800">Páginas</h1>
          <p className="text-[12px] text-gray-500">
            /{slug} · {source}
            {dirty && " · alterações não publicadas"}
          </p>
        </div>
        <Link prefetch={false} href={`/${slug}`} target="_blank" className="text-[13px] text-gray-600 underline hover:text-black">
          abrir página
        </Link>
        {source === "publicado" && (
          <Button variant="outline" size="sm" onClick={reset} disabled={busy}>
            padrão do código
          </Button>
        )}
        <Button size="sm" onClick={publish} disabled={busy}>
          {busy ? "salvando..." : "publicar"}
        </Button>
      </div>

      <Notice msg={msg} />

      <div className="mb-6 flex flex-wrap gap-2">
        {PAGE_SLUGS.map((s) => (
          <Button key={s} variant={s === slug ? "default" : "outline"} size="sm" onClick={() => setSlug(s)} disabled={busy}>
            {LABELS[s]}
          </Button>
        ))}
      </div>

      <section className="mb-6 grid gap-3 md:grid-cols-2">
        <TextField label="título" value={page.title} onChange={(v) => update({ title: v })} />
        <TextField label="subtítulo" value={page.subtitle} onChange={(v) => update({ subtitle: v })} />
        <TextField label="chamada final (título)" value={page.cta?.heading ?? ""} onChange={(v) => update({ cta: { heading: v, text: page.cta?.text ?? "" } })} />
        <TextField label="chamada final (texto)" value={page.cta?.text ?? ""} onChange={(v) => update({ cta: { heading: page.cta?.heading ?? "", text: v } })} />
      </section>

      <h2 className="mb-2 text-sm font-semibold text-gray-800">seções (arraste para reordenar)</h2>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={(e: DragEndEvent) => {
          if (!e.over || e.active.id === e.over.id) return;
          const from = page.categories.findIndex((c) => c.id === e.active.id);
          const to = page.categories.findIndex((c) => c.id === e.over!.id);
          update({ categories: arrayMove(page.categories, from, to) });
        }}
      >
        <SortableContext items={page.categories.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {page.categories.map((cat, ci) => (
              <SortableRow
                key={cat.id}
                id={cat.id}
                kicker={`${cat.items.length} pergunta${cat.items.length === 1 ? "" : "s"}`}
                title={cat.title || "(sem título)"}
                onRemove={() => {
                  if (window.confirm("Remover esta seção e suas perguntas?")) update({ categories: page.categories.filter((_, j) => j !== ci) });
                }}
              >
                <div className="space-y-3">
                  <TextField label="título da seção" value={cat.title} onChange={(v) => setCat(ci, { ...cat, title: v })} />
                  {cat.items.map((item, ii) => (
                    <div key={ii} className="rounded border bg-gray-50 p-2">
                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <TextField
                            label={`pergunta ${ii + 1}`}
                            value={item.question}
                            onChange={(v) => setCat(ci, { ...cat, items: cat.items.map((it, j) => (j === ii ? { ...it, question: v } : it)) })}
                          />
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setCat(ci, { ...cat, items: cat.items.filter((_, j) => j !== ii) })}>
                          remover
                        </Button>
                      </div>
                      <div className="mt-2">
                        <Field label="resposta">
                          <textarea
                            className={`${inputCls} h-28 py-1`}
                            value={item.answer}
                            onChange={(e) => setCat(ci, { ...cat, items: cat.items.map((it, j) => (j === ii ? { ...it, answer: e.target.value } : it)) })}
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={() => setCat(ci, { ...cat, items: [...cat.items, { question: "", answer: "" }] })}>
                    + pergunta
                  </Button>
                </div>
              </SortableRow>
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <Button variant="outline" size="sm" className="mt-2" onClick={() => update({ categories: [...page.categories, { id: newId(), title: "", items: [] }] })}>
        + seção
      </Button>

      <VersionHistory contentKey={key} label={LABELS[slug]} refreshKey={refresh} onRestored={load} />
    </div>
  );
}
