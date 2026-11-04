"use client";

import { useEffect, useState } from "react";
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
import { defaultHeader } from "@/data/home";
import { defaultBrands } from "@/data/brands";
import type { Brand, BrandsContent, HeaderContent, MegaMenuConfig, NavItem } from "@/types/storefront";
import { deleteContent, loadCollections, loadContent, saveContent, type CollectionOption } from "./api";
import { CollectionField, Field, LinesField, Notice, SortableRow, TextField, inputCls } from "./fields";
import VersionHistory from "./VersionHistory";

// ---------------------------------------------------------------------------
// Modelo do editor: cada item de menu carrega o próprio mega menu; na gravação
// vira o Record<label, MegaMenuConfig> que o Header consome.
// ---------------------------------------------------------------------------
type EditItem = NavItem & { id: string; megaMenu?: MegaMenuConfig };

const newId = () => Math.random().toString(36).slice(2, 8);
const toEdit = (items: NavItem[], menus: Record<string, MegaMenuConfig>): EditItem[] =>
  items.map((i) => ({ ...i, id: newId(), megaMenu: menus[i.label] }));
const strip = ({ id: _id, megaMenu: _m, ...item }: EditItem): NavItem => (item.tag ? item : { label: item.label, href: item.href });

function toHeader(a: { announcements: string[]; announcementHref: string }, nav: EditItem[], mobile: EditItem[]): HeaderContent {
  const megaMenus: Record<string, MegaMenuConfig> = {};
  [...nav, ...mobile].forEach((i) => {
    if (i.megaMenu && i.label) megaMenus[i.label] = i.megaMenu;
  });
  return {
    announcements: a.announcements.filter(Boolean),
    announcementHref: a.announcementHref,
    nav: nav.map(strip),
    mobileNav: mobile.map(strip),
    megaMenus,
  };
}

// Texto ⇄ estrutura para colunas de links e tiles de marca ("label | href | logo").
const splitPipe = (line: string) => line.split("|").map((s) => s.trim());
const parseLinks = (text: string) =>
  text
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => {
      const [label, href] = splitPipe(l);
      return { label, href: href ?? "" };
    });
const linksText = (links: { label: string; href: string }[]) => links.map((l) => `${l.label} | ${l.href}`).join("\n");

// ---------------------------------------------------------------------------
// Mega menu fields
// ---------------------------------------------------------------------------
function MegaMenuFields({
  cfg,
  collections,
  onChange,
}: {
  cfg: MegaMenuConfig;
  collections: CollectionOption[];
  onChange: (c: MegaMenuConfig) => void;
}) {
  switch (cfg.type) {
    case "links":
      return (
        <div className="space-y-3">
          {cfg.columns.map((col, ci) => (
            <div key={ci} className="rounded border bg-gray-50 p-2">
              <div className="mb-2 flex items-end gap-2">
                <div className="flex-1">
                  <TextField
                    label={`coluna ${ci + 1}: título`}
                    value={col.title}
                    onChange={(v) => onChange({ ...cfg, columns: cfg.columns.map((c, j) => (j === ci ? { ...c, title: v } : c)) })}
                  />
                </div>
                <Button variant="outline" size="sm" onClick={() => onChange({ ...cfg, columns: cfg.columns.filter((_, j) => j !== ci) })}>
                  remover coluna
                </Button>
              </div>
              <Field label="links (um por linha: texto | /link)">
                <textarea
                  className={`${inputCls} h-28 py-1 font-mono`}
                  defaultValue={linksText(col.links)}
                  onBlur={(e) =>
                    onChange({ ...cfg, columns: cfg.columns.map((c, j) => (j === ci ? { ...c, links: parseLinks(e.target.value) } : c)) })
                  }
                />
              </Field>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => onChange({ ...cfg, columns: [...cfg.columns, { title: "", links: [] }] })}>
            + coluna
          </Button>
          <LinesField
            label="coleções em destaque (handles; a 1ª com imagem aparece)"
            value={cfg.featuredHandles}
            rows={2}
            onChange={(v) => onChange({ ...cfg, featuredHandles: v.map((s) => s.trim()).filter(Boolean) })}
          />
        </div>
      );
    case "products":
      return (
        <div className="grid gap-3 md:grid-cols-2">
          <CollectionField label="coleção" value={cfg.collectionHandle} collections={collections} onChange={(h) => onChange({ ...cfg, collectionHandle: h })} />
          <TextField label='link "ver tudo"' value={cfg.viewAllHref} onChange={(v) => onChange({ ...cfg, viewAllHref: v })} />
          <label className="flex items-center gap-2 text-[12px] text-gray-600 md:col-span-2">
            <input type="checkbox" checked={!!cfg.fallbackNewest} onChange={(e) => onChange({ ...cfg, fallbackNewest: e.target.checked })} />
            se a coleção estiver vazia, mostrar os produtos mais recentes da loja
          </label>
        </div>
      );
    case "brands":
      return (
        <Field label="marcas (uma por linha: nome | /link | url do logo opcional)">
          <textarea
            className={`${inputCls} h-32 py-1 font-mono`}
            defaultValue={cfg.brands.map((b) => [b.label, b.href, b.logo].filter(Boolean).join(" | ")).join("\n")}
            onBlur={(e) =>
              onChange({
                ...cfg,
                brands: e.target.value
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((l) => {
                    const [label, href, logo] = splitPipe(l);
                    return logo ? { label, href: href ?? "", logo } : { label, href: href ?? "" };
                  }),
              })
            }
          />
        </Field>
      );
  }
}

const MENU_TYPES: { value: "" | MegaMenuConfig["type"]; label: string }[] = [
  { value: "", label: "sem mega menu (link direto)" },
  { value: "links", label: "colunas de links + imagem" },
  { value: "products", label: "produtos de uma coleção" },
  { value: "brands", label: "tiles de marcas" },
];

function emptyMenu(type: MegaMenuConfig["type"]): MegaMenuConfig {
  switch (type) {
    case "links":
      return { type, columns: [{ title: "", links: [] }], featuredHandles: [] };
    case "products":
      return { type, collectionHandle: "", viewAllHref: "", fallbackNewest: false };
    case "brands":
      return { type, brands: [] };
  }
}

// ---------------------------------------------------------------------------
// Sortable nav list
// ---------------------------------------------------------------------------
function NavList({
  title,
  items,
  collections,
  showMegaMenu,
  onChange,
}: {
  title: string;
  items: EditItem[];
  collections: CollectionOption[];
  showMegaMenu: boolean;
  onChange: (items: EditItem[]) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    onChange(arrayMove(items, items.findIndex((i) => i.id === e.active.id), items.findIndex((i) => i.id === e.over!.id)));
  };
  const setItem = (idx: number, next: EditItem) => onChange(items.map((it, j) => (j === idx ? next : it)));

  return (
    <section className="mb-8">
      <h2 className="mb-2 text-sm font-semibold text-gray-800">{title}</h2>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {items.map((it, idx) => (
              <SortableRow
                key={it.id}
                id={it.id}
                kicker={it.megaMenu ? `mega menu: ${it.megaMenu.type}` : undefined}
                title={`${it.label || "(sem texto)"} → ${it.href}${it.tag ? `  [${it.tag}]` : ""}`}
                onRemove={() => {
                  if (window.confirm("Remover este item?")) onChange(items.filter((_, j) => j !== idx));
                }}
              >
                <div className="grid gap-3 md:grid-cols-3">
                  <TextField label="texto" value={it.label} onChange={(v) => setItem(idx, { ...it, label: v })} />
                  <TextField label="link" value={it.href} onChange={(v) => setItem(idx, { ...it, href: v })} />
                  <TextField label="etiqueta (ex.: novo)" value={it.tag ?? ""} onChange={(v) => setItem(idx, { ...it, tag: v || undefined })} />
                  {showMegaMenu && (
                    <div className="md:col-span-3">
                      <Field label="mega menu (abre ao passar o mouse no desktop; vira acordeão no mobile)">
                        <select
                          className={inputCls}
                          value={it.megaMenu?.type ?? ""}
                          onChange={(e) => {
                            const t = e.target.value as "" | MegaMenuConfig["type"];
                            setItem(idx, { ...it, megaMenu: t ? emptyMenu(t) : undefined });
                          }}
                        >
                          {MENU_TYPES.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                      {it.megaMenu && (
                        <div className="mt-3">
                          <MegaMenuFields cfg={it.megaMenu} collections={collections} onChange={(c) => setItem(idx, { ...it, megaMenu: c })} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </SortableRow>
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <Button variant="outline" size="sm" className="mt-2" onClick={() => onChange([...items, { id: newId(), label: "", href: "/shop/" }])}>
        + item
      </Button>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------
export default function NavEditor() {
  const [loaded, setLoaded] = useState(false);
  const [source, setSource] = useState<"publicado" | "padrão do código">("padrão do código");
  const [announcements, setAnnouncements] = useState<string[]>([]);
  const [announcementHref, setAnnouncementHref] = useState("");
  const [nav, setNav] = useState<EditItem[]>([]);
  const [mobile, setMobile] = useState<EditItem[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandsSource, setBrandsSource] = useState<"publicado" | "padrão do código">("padrão do código");
  const [collections, setCollections] = useState<CollectionOption[]>([]);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [refresh, setRefresh] = useState(0);
  // o textarea de marcas é não controlado (defaultValue): a chave força remontagem ao recarregar
  const [brandsKey, setBrandsKey] = useState(0);

  const applyHeader = (h: HeaderContent) => {
    setAnnouncements(h.announcements);
    setAnnouncementHref(h.announcementHref);
    setNav(toEdit(h.nav, h.megaMenus));
    // No mobile, só itens cujo label não tem mega menu no desktop carregam o próprio
    const desktopLabels = new Set(h.nav.map((i) => i.label));
    setMobile(toEdit(h.mobileNav, Object.fromEntries(Object.entries(h.megaMenus).filter(([k]) => !desktopLabels.has(k)))));
  };

  const reload = async () => {
    const h = await loadContent<HeaderContent>("header");
    applyHeader(h ?? defaultHeader);
    setSource(h ? "publicado" : "padrão do código");
    const b = await loadContent<BrandsContent>("brands");
    setBrands((b ?? defaultBrands).brands);
    setBrandsSource(b ? "publicado" : "padrão do código");
    setDirty(false);
    setBrandsKey((n) => n + 1);
  };

  useEffect(() => {
    (async () => {
      try {
        const h = await loadContent<HeaderContent>("header");
        applyHeader(h ?? defaultHeader);
        setSource(h ? "publicado" : "padrão do código");
        const b = await loadContent<BrandsContent>("brands");
        setBrands((b ?? defaultBrands).brands);
        setBrandsSource(b ? "publicado" : "padrão do código");
      } catch (e) {
        setMsg({ kind: "err", text: e instanceof Error ? e.message : "Falha ao carregar" });
        applyHeader(defaultHeader);
        setBrands(defaultBrands.brands);
      } finally {
        setLoaded(true);
      }
    })();
    loadCollections().then(setCollections);
  }, []);

  const touch = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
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

  if (!loaded) return <p className="p-6 text-sm text-gray-500">carregando...</p>;

  const publish = () =>
    run(async () => {
      if (!window.confirm("Publicar a navegação e a barra de marcas no site ao vivo?")) return;
      // Mobile: itens cujo label existe no desktop reaproveitam o mega menu de lá.
      const desktopMenus = Object.fromEntries(nav.filter((i) => i.megaMenu).map((i) => [i.label, i.megaMenu!]));
      const mobileWithMenus = mobile.map((i) => (desktopMenus[i.label] ? { ...i, megaMenu: desktopMenus[i.label] } : i));
      await saveContent("header", toHeader({ announcements, announcementHref }, nav, mobileWithMenus));
      await saveContent("brands", { brands: brands.filter((b) => b.label && b.handle) } satisfies BrandsContent);
      setSource("publicado");
      setBrandsSource("publicado");
      setDirty(false);
      setRefresh((n) => n + 1);
    }, "navegação publicada");

  const resetDefault = () =>
    run(async () => {
      if (!window.confirm("Voltar a navegação e as marcas para o padrão do código? Isso apaga o que foi publicado.")) return;
      await deleteContent("header");
      await deleteContent("brands");
      applyHeader(defaultHeader);
      setBrands(defaultBrands.brands);
      setSource("padrão do código");
      setBrandsSource("padrão do código");
      setDirty(false);
      setRefresh((n) => n + 1);
      setBrandsKey((n) => n + 1);
    }, "padrão do código restaurado");

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-xl font-bold text-gray-800">Navegação</h1>
          <p className="text-[12px] text-gray-500">
            menu: {source} · marcas: {brandsSource}
            {dirty && " · alterações não publicadas"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={resetDefault} disabled={busy}>
          padrão do código
        </Button>
        <Button size="sm" onClick={publish} disabled={busy}>
          {busy ? "salvando..." : "publicar"}
        </Button>
      </div>

      <Notice msg={msg} />

      <section className="mb-8 grid gap-3 md:grid-cols-2">
        <LinesField label="barra de anúncios (alternam a cada 4s)" value={announcements} rows={3} onChange={touch(setAnnouncements)} />
        <TextField label="link da barra de anúncios" value={announcementHref} onChange={touch(setAnnouncementHref)} />
      </section>

      <NavList title="menu desktop (esquerda do logo)" items={nav} collections={collections} showMegaMenu onChange={touch(setNav)} />
      <NavList
        title="gaveta mobile (itens com o mesmo texto de um item desktop herdam o mega menu dele)"
        items={mobile}
        collections={collections}
        showMegaMenu={false}
        onChange={touch(setMobile)}
      />

      <section className="mb-8">
        <h2 className="mb-2 text-sm font-semibold text-gray-800">barra de marcas (páginas /shop de marca)</h2>
        <Field label="uma por linha: nome | handle da coleção na Shopify (lista vazia = sem barra)">
          <textarea
            key={brandsKey}
            className={`${inputCls} h-48 py-1 font-mono`}
            defaultValue={brands.map((b) => `${b.label} | ${b.handle}`).join("\n")}
            onBlur={(e) =>
              touch(setBrands)(
                e.target.value
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((l) => {
                    const [label, handle] = splitPipe(l);
                    return { label, handle: handle ?? "" };
                  }),
              )
            }
          />
        </Field>
      </section>

      <p className="text-[12px] text-gray-500">
        O cabeçalho aparece em todas as páginas, por isso não tem rascunho: publicar aplica na hora. Campos de texto em
        lista são lidos ao sair do campo.
      </p>

      <VersionHistory contentKey="header" label="menu" refreshKey={refresh} onRestored={reload} />
      <VersionHistory contentKey="brands" label="marcas" refreshKey={refresh} onRestored={reload} />
    </div>
  );
}
