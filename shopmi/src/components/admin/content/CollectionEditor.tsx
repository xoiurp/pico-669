"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { sortOptions } from "@/components/shop/ShopSortSelect";
import type { CollectionContent } from "@/types/storefront";
import { deleteContent, loadCollections, loadContent, saveContent, type CollectionOption } from "./api";
import { Field, MediaField, Notice, TextField, inputCls } from "./fields";
import VersionHistory from "./VersionHistory";

const EMPTY: CollectionContent = {};
const key = (handle: string) => `collection:${handle}`;

/** Edita o conteúdo próprio de cada página /shop/<handle>. Vazio = tudo vem da Shopify. */
export default function CollectionEditor() {
  const [collections, setCollections] = useState<CollectionOption[] | null>(null);
  const [handle, setHandle] = useState("");
  const [content, setContent] = useState<CollectionContent>(EMPTY);
  const [source, setSource] = useState<"publicado" | "só Shopify">("só Shopify");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    loadCollections().then(setCollections);
  }, []);

  const reload = () =>
    loadContent<CollectionContent>(key(handle))
      .then((c) => {
        setContent(c ?? EMPTY);
        setSource(c ? "publicado" : "só Shopify");
        setDirty(false);
      })
      .catch((e) => setMsg({ kind: "err", text: e instanceof Error ? e.message : "Falha ao carregar" }));

  useEffect(() => {
    if (!handle) return;
    setMsg(null);
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);

  const set = (k: keyof CollectionContent, v: string) => {
    setContent({ ...content, [k]: v });
    setDirty(true);
  };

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
      // Só grava campos preenchidos; o resto segue vindo da Shopify.
      const clean = Object.fromEntries(Object.entries(content).filter(([, v]) => typeof v === "string" && v.trim()));
      await saveContent(key(handle), clean);
      setSource("publicado");
      setDirty(false);
      setRefresh((n) => n + 1);
    }, "coleção publicada");

  const reset = () =>
    run(async () => {
      if (!window.confirm("Apagar o conteúdo editado desta coleção e voltar ao que vem da Shopify?")) return;
      await deleteContent(key(handle));
      setContent(EMPTY);
      setSource("só Shopify");
      setDirty(false);
      setRefresh((n) => n + 1);
    }, "coleção voltou ao padrão da Shopify");

  if (!collections) return <p className="p-6 text-sm text-gray-500">carregando coleções...</p>;

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-xl font-bold text-gray-800">Coleções</h1>
          <p className="text-[12px] text-gray-500">
            {handle ? (
              <>
                /shop/{handle} · {source}
                {dirty && " · alterações não publicadas"}
              </>
            ) : (
              "escolha uma coleção da Shopify para editar a página dela"
            )}
          </p>
        </div>
        {handle && (
          <>
            <Link prefetch={false} href={`/shop/${handle}`} target="_blank" className="text-[13px] text-gray-600 underline hover:text-black">
              abrir página
            </Link>
            {source === "publicado" && (
              <Button variant="outline" size="sm" onClick={reset} disabled={busy}>
                voltar ao padrão
              </Button>
            )}
            <Button size="sm" onClick={publish} disabled={busy || !dirty}>
              {busy ? "salvando..." : "publicar"}
            </Button>
          </>
        )}
      </div>

      <Notice msg={msg} />

      <div className="mb-6 max-w-md">
        <Field label="coleção">
          <select className={inputCls} value={handle} onChange={(e) => setHandle(e.target.value)}>
            <option value="">— escolha —</option>
            {collections.map((c) => (
              <option key={c.handle} value={c.handle}>
                {c.title} ({c.handle})
              </option>
            ))}
          </select>
        </Field>
      </div>

      {handle && (
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="título (vazio = título da Shopify)" value={content.title ?? ""} onChange={(v) => set("title", v)} />
          <TextField label="subtítulo (vazio = descrição da Shopify)" value={content.subtitle ?? ""} onChange={(v) => set("subtitle", v)} />
          <div className="md:col-span-2">
            <MediaField label="imagem de capa (acima do título)" value={content.cover ?? ""} accept="image/*" onChange={(u) => set("cover", u)} />
          </div>
          <Field label="ordenação padrão (quando o cliente ainda não escolheu)">
            <select className={inputCls} value={content.defaultSort ?? ""} onChange={(e) => set("defaultSort", e.target.value)}>
              <option value="">em destaque (padrão)</option>
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <div className="md:col-span-2">
            <Field label="texto da coleção (abaixo da grade; linhas em branco separam parágrafos)">
              <textarea className={`${inputCls} h-40 py-1`} value={content.body ?? ""} onChange={(e) => set("body", e.target.value)} />
            </Field>
          </div>
          <TextField label="título para o Google (SEO)" value={content.seoTitle ?? ""} onChange={(v) => set("seoTitle", v)} />
          <TextField label="descrição para o Google (SEO)" value={content.seoDescription ?? ""} onChange={(v) => set("seoDescription", v)} />
        </div>
      )}

      <p className="mt-6 text-[12px] text-gray-500">
        Produtos, filtros e ordem dentro da coleção continuam vindo da Shopify. Publicar aplica na hora na página da coleção.
      </p>

      {handle && <VersionHistory contentKey={key(handle)} label={handle} refreshKey={refresh} onRestored={() => void reload()} />}
    </div>
  );
}
