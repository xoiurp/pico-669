"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { defaultSettings } from "@/data/settings";
import { THEME_COLOR_KEYS, type SiteSettings, type ThemeColorKey } from "@/types/storefront";
import { deleteContent, loadContent, saveContent } from "./api";
import { Field, Notice, TextField, inputCls } from "./fields";
import VersionHistory from "./VersionHistory";

const KEY = "settings";
const COLOR_LABELS: Record<ThemeColorKey, string> = {
  background: "fundo da página",
  foreground: "texto principal",
  "brand-dark": "botões e destaques escuros",
  "brand-text": "texto secundário",
  "brand-text-light": "texto apagado",
  "brand-border": "bordas",
  "brand-bg-subtle": "fundo suave (seções)",
  grey: "cinza de apoio",
  placeholder: "fundo de imagens carregando",
  announcement: "barra de anúncios",
  "nav-border": "linhas do menu",
};

/** Ajustes gerais: botão de WhatsApp e cores da marca (chave "settings"). */
export default function SettingsEditor() {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [source, setSource] = useState<"publicado" | "padrão do código">("padrão do código");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [refresh, setRefresh] = useState(0);

  const load = async () => {
    const c = await loadContent<SiteSettings>(KEY);
    setS({ ...defaultSettings, ...(c ?? {}) });
    setSource(c ? "publicado" : "padrão do código");
    setDirty(false);
  };
  useEffect(() => {
    load().catch((e) => setMsg({ kind: "err", text: e instanceof Error ? e.message : "Falha ao carregar" }));
  }, []);

  if (!s) return <p className="p-6 text-sm text-gray-500">carregando...</p>;

  const wa = s.whatsapp ?? defaultSettings.whatsapp!;
  const update = (next: SiteSettings) => {
    setS(next);
    setDirty(true);
  };
  const setWa = (patch: Partial<NonNullable<SiteSettings["whatsapp"]>>) => update({ ...s, whatsapp: { ...wa, ...patch } });
  const setColor = (k: ThemeColorKey, v: string) => {
    const colors = { ...(s.colors ?? {}) };
    if (v) colors[k] = v;
    else delete colors[k];
    update({ ...s, colors });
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
      if (!window.confirm("Publicar os ajustes no site ao vivo?")) return;
      await saveContent(KEY, s);
      setSource("publicado");
      setDirty(false);
      setRefresh((n) => n + 1);
    }, "ajustes publicados");

  const reset = () =>
    run(async () => {
      if (!window.confirm("Voltar aos ajustes padrão do código (sem WhatsApp, cores originais)?")) return;
      await deleteContent(KEY);
      await load();
      setRefresh((n) => n + 1);
    }, "padrão do código restaurado");

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-xl font-bold text-gray-800">Ajustes</h1>
          <p className="text-[12px] text-gray-500">
            {source}
            {dirty && " · alterações não publicadas"}
          </p>
        </div>
        {source === "publicado" && (
          <Button variant="outline" size="sm" onClick={reset} disabled={busy}>
            padrão do código
          </Button>
        )}
        <Button size="sm" onClick={publish} disabled={busy || !dirty}>
          {busy ? "salvando..." : "publicar"}
        </Button>
      </div>

      <Notice msg={msg} />

      <section className="mb-8 rounded-lg border bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-gray-800">botão de WhatsApp</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex items-center gap-2 text-[12px] text-gray-600 md:col-span-2">
            <input type="checkbox" checked={wa.enabled} onChange={(e) => setWa({ enabled: e.target.checked })} />
            mostrar botão flutuante de WhatsApp em todas as páginas
          </label>
          <TextField label="número com DDI, só dígitos (ex.: 5519994133851)" value={wa.number} onChange={(v) => setWa({ number: v.replace(/\D/g, "") })} />
          <Field label="lado da tela">
            <select className={inputCls} value={wa.position ?? "right"} onChange={(e) => setWa({ position: e.target.value as "right" | "left" })}>
              <option value="right">direita</option>
              <option value="left">esquerda</option>
            </select>
          </Field>
          <div className="md:col-span-2">
            <TextField label="mensagem inicial" value={wa.message ?? ""} onChange={(v) => setWa({ message: v })} />
          </div>
        </div>
      </section>

      <section className="mb-8 rounded-lg border bg-white p-4">
        <h2 className="mb-1 text-sm font-semibold text-gray-800">cores</h2>
        <p className="mb-3 text-[12px] text-gray-500">Vazio = cor original do tema. Use o seletor ou digite um hex.</p>
        <div className="grid gap-3 md:grid-cols-2">
          {THEME_COLOR_KEYS.map((k) => (
            <label key={k} className="flex items-center gap-2 text-[12px] text-gray-600">
              <input
                type="color"
                value={s.colors?.[k] ?? "#ffffff"}
                onChange={(e) => setColor(k, e.target.value)}
                className="h-8 w-10 cursor-pointer border-0 bg-transparent p-0"
              />
              <span className="w-44">{COLOR_LABELS[k]}</span>
              <input className={`${inputCls} w-28`} placeholder="original" value={s.colors?.[k] ?? ""} onChange={(e) => setColor(k, e.target.value.trim())} />
            </label>
          ))}
        </div>
      </section>

      <VersionHistory contentKey={KEY} label="ajustes" refreshKey={refresh} onRestored={load} />
    </div>
  );
}
