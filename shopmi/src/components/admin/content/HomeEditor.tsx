"use client";

import { useCallback, useEffect, useState } from "react";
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
import { defaultHome } from "@/data/home";
import type { HomeBlock, HomeBlockType, HomeContent } from "@/types/storefront";
import { deleteContent, loadCollections, loadContent, saveContent, type CollectionOption } from "./api";
import { CollectionField, Field, LinesField, MediaField, Notice, SortableRow, TextField, inputCls } from "./fields";
import VersionHistory from "./VersionHistory";

const PUBLISHED = "home";
const DRAFT = "home:draft";

// ---------------------------------------------------------------------------
// Block factory / labels
// ---------------------------------------------------------------------------
const LABELS: Record<HomeBlockType, string> = {
  hero: "hero (capa)",
  products: "fileira de produtos",
  text: "texto",
  video: "banner de vídeo",
  newsletter: "newsletter",
  store: "loja física",
};

const newId = (type: HomeBlockType) => `${type}-${Math.random().toString(36).slice(2, 8)}`;

function newBlock(type: HomeBlockType): HomeBlock {
  const base = { id: newId(type), enabled: true };
  switch (type) {
    case "hero":
      return { ...base, type, image: "", mobileImage: "", video: "", videoMobile: "", heading: "", sub: "", cta: "comprar:agora", href: "/shop/produtos" };
    case "products":
      return { ...base, type, collectionHandle: "", href: "", intro: { title: "", text: "", cta: "" }, sectionImage: "", sectionImageMobile: "", noImage: false };
    case "text":
      return { ...base, type, lines: [""], cta: "comprar:agora", href: "/shop/produtos" };
    case "video":
      return { ...base, type, heading: "", sub: "", href: "", video: "", poster: "" };
    case "newsletter":
      return { ...base, type, heading: "", perks: [""], disclaimer: "" };
    case "store":
      return { ...base, type };
  }
}

function summary(b: HomeBlock): string {
  switch (b.type) {
    case "products":
      return [b.intro?.title, b.collectionHandle ? `coleção: ${b.collectionHandle}` : "sem coleção"].filter(Boolean).join(" · ");
    case "text":
      return b.lines[0] || "sem texto";
    case "store":
      return "textos e horários em src/data/home.ts (store)";
    default:
      return b.heading || "sem título";
  }
}

// ---------------------------------------------------------------------------
// Per-type editors
// ---------------------------------------------------------------------------
function BlockFields({
  block,
  collections,
  onChange,
}: {
  block: HomeBlock;
  collections: CollectionOption[];
  onChange: (b: HomeBlock) => void;
}) {
  // Campo por tipo: o `switch` abaixo já garante que a chave existe no bloco.
  const set = (key: string, value: unknown) => onChange({ ...block, [key]: value } as HomeBlock);

  switch (block.type) {
    case "hero":
      return (
        <div className="grid gap-3 md:grid-cols-2">
          <MediaField label="imagem desktop" value={block.image} accept="image/*" onChange={(u) => set("image", u)} />
          <MediaField label="imagem mobile (retrato)" value={block.mobileImage ?? ""} accept="image/*" onChange={(u) => set("mobileImage", u)} />
          <MediaField
            label="vídeo desktop (opcional, mp4; a imagem vira poster)"
            value={block.video ?? ""}
            accept="video/*"
            onChange={(u, poster) => onChange({ ...block, video: u, image: block.image || poster || "" })}
          />
          <MediaField
            label="vídeo mobile (opcional, mp4)"
            value={block.videoMobile ?? ""}
            accept="video/*"
            onChange={(u, poster) => onChange({ ...block, videoMobile: u, mobileImage: block.mobileImage || poster || "" })}
          />
          <TextField label="título" value={block.heading} onChange={(v) => set("heading", v)} />
          <TextField label="subtítulo" value={block.sub} onChange={(v) => set("sub", v)} />
          <TextField label="texto do botão" value={block.cta} onChange={(v) => set("cta", v)} />
          <TextField label="link do botão" value={block.href} onChange={(v) => set("href", v)} />
        </div>
      );
    case "products":
      return (
        <div className="grid gap-3 md:grid-cols-2">
          <CollectionField
            label="coleção da Shopify"
            value={block.collectionHandle}
            collections={collections}
            onChange={(handle) => onChange({ ...block, collectionHandle: handle, href: block.href || `/shop/${handle}` })}
          />
          <TextField label="link da seção" value={block.href} onChange={(v) => set("href", v)} />
          <TextField label="título da seção (opcional)" value={block.intro?.title ?? ""} onChange={(v) => onChange({ ...block, intro: { title: v, text: block.intro?.text ?? "", cta: block.intro?.cta ?? "" } })} />
          <TextField label="texto do botão" value={block.intro?.cta ?? ""} onChange={(v) => onChange({ ...block, intro: { title: block.intro?.title ?? "", text: block.intro?.text ?? "", cta: v } })} />
          <div className="md:col-span-2">
            <Field label="texto da seção">
              <textarea className={`${inputCls} h-20 py-1`} value={block.intro?.text ?? ""} onChange={(e) => onChange({ ...block, intro: { title: block.intro?.title ?? "", text: e.target.value, cta: block.intro?.cta ?? "" } })} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-[12px] text-gray-600 md:col-span-2">
            <input type="checkbox" checked={!!block.noImage} onChange={(e) => set("noImage", e.target.checked)} />
            seção sem foto
          </label>
          {!block.noImage && (
            <>
              <MediaField label="foto desktop (1920×853; vazio = imagem da coleção na Shopify)" value={block.sectionImage ?? ""} accept="image/*" onChange={(u) => set("sectionImage", u)} />
              <MediaField label="foto mobile (1080×1314; vazio = usa a desktop)" value={block.sectionImageMobile ?? ""} accept="image/*" onChange={(u) => set("sectionImageMobile", u)} />
            </>
          )}
        </div>
      );
    case "text":
      return (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <LinesField label="parágrafos" value={block.lines} onChange={(v) => set("lines", v)} />
          </div>
          <TextField label="texto do botão" value={block.cta} onChange={(v) => set("cta", v)} />
          <TextField label="link do botão" value={block.href} onChange={(v) => set("href", v)} />
        </div>
      );
    case "video":
      return (
        <div className="grid gap-3 md:grid-cols-2">
          <MediaField
            label="vídeo (mp4)"
            value={block.video}
            accept="video/*"
            onChange={(u, poster) => onChange({ ...block, video: u, poster: block.poster || poster || "" })}
          />
          <MediaField label="poster (imagem antes do vídeo)" value={block.poster} accept="image/*" onChange={(u) => set("poster", u)} />
          <TextField label="título" value={block.heading} onChange={(v) => set("heading", v)} />
          <TextField label="subtítulo (opcional)" value={block.sub ?? ""} onChange={(v) => set("sub", v)} />
          <TextField label="link" value={block.href} onChange={(v) => set("href", v)} />
        </div>
      );
    case "newsletter":
      return (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <TextField label="título" value={block.heading} onChange={(v) => set("heading", v)} />
          </div>
          <LinesField label="vantagens" value={block.perks} onChange={(v) => set("perks", v)} />
          <Field label="aviso legal">
            <textarea className={`${inputCls} h-24 py-1`} value={block.disclaimer} onChange={(e) => set("disclaimer", e.target.value)} />
          </Field>
        </div>
      );
    case "store":
      return (
        <p className="text-[12px] text-gray-500">
          Este bloco só muda de posição ou visibilidade. Textos, horários e foto da loja ficam em <code>src/data/home.ts</code> (store) e o
          endereço em <code>src/brand.ts</code>.
        </p>
      );
  }
}

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------
export default function HomeEditor() {
  const [blocks, setBlocks] = useState<HomeBlock[] | null>(null);
  const [source, setSource] = useState<"rascunho" | "publicado" | "padrão do código">("padrão do código");
  const [collections, setCollections] = useState<CollectionOption[]>([]);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [refresh, setRefresh] = useState(0);

  const load = useCallback(async () => {
    try {
      const draft = await loadContent<HomeContent>(DRAFT);
      if (draft) {
        setBlocks(draft.blocks);
        setSource("rascunho");
        return;
      }
      const published = await loadContent<HomeContent>(PUBLISHED);
      if (published) {
        setBlocks(published.blocks);
        setSource("publicado");
        return;
      }
      setBlocks(defaultHome.blocks);
      setSource("padrão do código");
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Falha ao carregar" });
      setBlocks(defaultHome.blocks);
    }
  }, []);

  useEffect(() => {
    load();
    loadCollections().then(setCollections);
  }, [load]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const update = (next: HomeBlock[]) => {
    setBlocks(next);
    setDirty(true);
  };

  const onDragEnd = (e: DragEndEvent) => {
    if (!blocks || !e.over || e.active.id === e.over.id) return;
    const from = blocks.findIndex((b) => b.id === e.active.id);
    const to = blocks.findIndex((b) => b.id === e.over!.id);
    update(arrayMove(blocks, from, to));
  };

  const run = async (label: string, fn: () => Promise<void>, ok: string) => {
    setBusy(label);
    setMsg(null);
    try {
      await fn();
      setMsg({ kind: "ok", text: ok });
    } catch (e) {
      setMsg({ kind: "err", text: e instanceof Error ? e.message : "Falha" });
    } finally {
      setBusy(null);
    }
  };

  if (!blocks) return <p className="p-6 text-sm text-gray-500">carregando...</p>;

  const content: HomeContent = { blocks };

  const saveDraft = () =>
    run("rascunho", async () => {
      await saveContent(DRAFT, content);
      setSource("rascunho");
      setDirty(false);
    }, "rascunho salvo");

  const preview = () =>
    run("prévia", async () => {
      await saveContent(DRAFT, content);
      setSource("rascunho");
      setDirty(false);
      window.open("/preview/home", "_blank");
    }, "rascunho salvo; prévia aberta em nova aba");

  const publish = () =>
    run("publicar", async () => {
      if (!window.confirm("Publicar esta versão da home no site ao vivo?")) return;
      await saveContent(PUBLISHED, content);
      await deleteContent(DRAFT);
      setSource("publicado");
      setDirty(false);
      setRefresh((n) => n + 1);
    }, "home publicada");

  const discard = () =>
    run("descartar", async () => {
      if (!window.confirm("Descartar o rascunho e voltar para a versão publicada?")) return;
      await deleteContent(DRAFT);
      setDirty(false);
      await load();
    }, "rascunho descartado");

  const resetDefault = () => {
    if (!window.confirm("Carregar o layout padrão do código no editor? (nada é publicado até você publicar)")) return;
    update(defaultHome.blocks);
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-xl font-bold text-gray-800">Home</h1>
          <p className="text-[12px] text-gray-500">
            editando: {source}
            {dirty && " · alterações não salvas"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={resetDefault} disabled={!!busy}>
          padrão do código
        </Button>
        {source === "rascunho" && (
          <Button variant="outline" size="sm" onClick={discard} disabled={!!busy}>
            descartar rascunho
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={saveDraft} disabled={!!busy}>
          salvar rascunho
        </Button>
        <Button variant="outline" size="sm" onClick={preview} disabled={!!busy}>
          pré-visualizar
        </Button>
        <Button size="sm" onClick={publish} disabled={!!busy}>
          {busy === "publicar" ? "publicando..." : "publicar"}
        </Button>
      </div>

      <Notice msg={msg} />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {blocks.map((b, i) => (
              <SortableRow
                key={b.id}
                id={b.id}
                kicker={LABELS[b.type]}
                title={summary(b)}
                dimmed={!b.enabled}
                headerExtra={
                  <label className="flex items-center gap-1 text-[12px] text-gray-600">
                    <input
                      type="checkbox"
                      checked={b.enabled}
                      onChange={(e) => update(blocks.map((x, j) => (j === i ? { ...x, enabled: e.target.checked } : x)))}
                    />
                    visível
                  </label>
                }
                onRemove={() => {
                  if (window.confirm("Remover este bloco?")) update(blocks.filter((_, j) => j !== i));
                }}
              >
                <BlockFields block={b} collections={collections} onChange={(nb) => update(blocks.map((x, j) => (j === i ? nb : x)))} />
              </SortableRow>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-gray-600">
        adicionar bloco:
        {(Object.keys(LABELS) as HomeBlockType[]).map((t) => (
          <Button key={t} variant="outline" size="sm" onClick={() => update([...blocks, newBlock(t)])}>
            + {LABELS[t]}
          </Button>
        ))}
      </div>

      <p className="mt-6 text-[12px] text-gray-500">
        A prévia abre em <Link prefetch={false} href="/preview/home" target="_blank" className="underline">/preview/home</Link> e mostra o
        rascunho salvo. Publicar troca o site ao vivo na hora.
      </p>

      <VersionHistory
        contentKey={PUBLISHED}
        label="home publicada"
        refreshKey={refresh}
        onRestored={async () => {
          // a versão restaurada é a publicada; um rascunho aberto continuaria por cima dela
          await deleteContent(DRAFT);
          await load();
        }}
      />
    </div>
  );
}
