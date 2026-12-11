"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Loader2, Save } from "lucide-react";

// Tela de edição do produto. Edita aqui o que é texto e preço; estoque, imagens,
// novas opções e tudo que a Shopify valida melhor abre direto no admin dela.

interface Variant {
  id: string; // GID
  title: string;
  price: string;
  compareAtPrice: string;
  inventoryQuantity: number;
  selectedOptions: { name: string; value: string }[];
}

interface Product {
  id: string; // numérico
  title: string;
  description: string;
  handle: string;
  status: string;
  vendor: string;
  productType: string;
  tags: string;
  images: { id?: string; src: string; altText?: string }[];
  options: { name: string; values: string[] }[];
  variants: Variant[];
}

const STORE = (process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN ?? "").replace(".myshopify.com", "");
const shopifyUrl = (id: string) => `https://admin.shopify.com/store/${STORE}/products/${id}`;

const input =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-[#333]";
const label = "mb-1 block text-sm font-medium text-gray-700";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // nova variante: um valor por opção + preço
  const [newVariant, setNewVariant] = useState<Record<string, string>>({});
  const [newPrice, setNewPrice] = useState("");

  const load = async () => {
    const response = await fetch(`/api/admin/products/${productId}`);
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.error || "Produto não encontrado");
    const p = data.product;
    setProduct({
      id: p.id.replace("gid://shopify/Product/", ""),
      title: p.title || "",
      description: p.descriptionHtml || "",
      handle: p.handle || "",
      status: p.status?.toLowerCase() || "draft",
      vendor: p.vendor || "",
      productType: p.productType || "",
      tags: Array.isArray(p.tags) ? p.tags.join(", ") : p.tags || "",
      images: (p.images ?? []).map((img: { id?: string; url: string; altText?: string }) => ({
        id: img.id,
        src: img.url,
        altText: img.altText || p.title,
      })),
      options: (p.options ?? []).map((o: { name: string; values: string[] }) => ({ name: o.name, values: o.values ?? [] })),
      variants: (p.variants ?? []).map((v: Variant) => ({
        id: v.id,
        title: v.title || "",
        price: v.price || "0.00",
        compareAtPrice: v.compareAtPrice || "",
        inventoryQuantity: v.inventoryQuantity || 0,
        selectedOptions: v.selectedOptions ?? [],
      })),
    });
  };

  useEffect(() => {
    if (!productId) return;
    load()
      .catch((err) => setError(err instanceof Error ? err.message : "Erro ao carregar produto"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const save = async (extra: Record<string, unknown> = {}, ok = "Produto salvo") => {
    if (!product) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const body = {
        title: product.title,
        handle: product.handle,
        vendor: product.vendor,
        productType: product.productType,
        tags: product.tags,
        descriptionHtml: product.description,
        status: product.status.toUpperCase(),
        variants: product.variants.map((v) => ({ id: v.id, price: v.price, compareAtPrice: v.compareAtPrice || null })),
        ...extra,
      };
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        const detail = Array.isArray(data.details) ? data.details.map((d: { message: string }) => d.message).join("; ") : "";
        throw new Error([data.error || "Erro ao salvar produto", detail].filter(Boolean).join(": "));
      }
      await load();
      setNotice(ok);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar produto");
    } finally {
      setSaving(false);
    }
  };

  const update = (field: keyof Product, value: string) => product && setProduct({ ...product, [field]: value });
  const updateVariant = (i: number, field: "price" | "compareAtPrice", value: string) =>
    product && setProduct({ ...product, variants: product.variants.map((v, j) => (j === i ? { ...v, [field]: value } : v)) });

  const addVariant = () => {
    if (!product) return;
    const optionValues = product.options.map((o) => ({ optionName: o.name, name: (newVariant[o.name] ?? "").trim() }));
    if (optionValues.some((o) => !o.name) || !newPrice) {
      setError("Preencha todas as opções e o preço da nova variante");
      return;
    }
    save({ newVariants: [{ optionValues, price: newPrice }] }, "Variante criada").then(() => {
      setNewVariant({});
      setNewPrice("");
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 text-gray-600">
        <Loader2 className="mr-2 h-6 w-6 animate-spin" /> Carregando produto...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mb-4 text-lg font-medium text-red-500">{error || "Produto não encontrado"}</div>
          <button onClick={() => router.back()} className="font-medium text-[#555] hover:text-black">
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={() => router.back()} className="rounded-lg p-2 transition-colors hover:bg-gray-100" aria-label="voltar">
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Editar Produto</h1>
              <p className="mt-1 text-sm text-gray-600">ID: {productId}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link prefetch={false} href={`/product/${product.handle}`} target="_blank" className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">
              ver no site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <a href={shopifyUrl(product.id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">
              abrir na Shopify <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              onClick={() => save()}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-brand-dark px-6 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>{saving ? "Salvando..." : "Salvar"}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
        {notice && <p className="mb-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-800">{notice}</p>}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Básico */}
            <section className="rounded-lg border border-gray-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">Informações Básicas</h2>
              <div className="space-y-4">
                <div>
                  <label className={label}>Título do Produto</label>
                  <input className={input} value={product.title} onChange={(e) => update("title", e.target.value)} />
                </div>
                <div>
                  <label className={label}>Descrição (HTML)</label>
                  <textarea className={input} rows={6} value={product.description} onChange={(e) => update("description", e.target.value)} />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className={label}>Handle/URL</label>
                    <input className={input} value={product.handle} onChange={(e) => update("handle", e.target.value)} />
                  </div>
                  <div>
                    <label className={label}>Tipo de Produto</label>
                    <input className={input} value={product.productType} onChange={(e) => update("productType", e.target.value)} />
                  </div>
                  <div>
                    <label className={label}>Fornecedor / marca</label>
                    <input className={input} value={product.vendor} onChange={(e) => update("vendor", e.target.value)} />
                  </div>
                  <div>
                    <label className={label}>Tags</label>
                    <input className={input} value={product.tags} onChange={(e) => update("tags", e.target.value)} placeholder="tag1, tag2, tag3" />
                  </div>
                </div>
              </div>
            </section>

            {/* Opções e variantes */}
            <section className="rounded-lg border border-gray-200 bg-white p-6">
              <h2 className="mb-1 text-lg font-semibold text-gray-900">Opções e Variantes</h2>
              <p className="mb-4 text-sm text-gray-500">
                {product.options.length > 0
                  ? product.options.map((o) => `${o.name}: ${o.values.join(", ")}`).join(" · ")
                  : "Produto sem opções (variante única)."}
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs uppercase tracking-wide text-gray-500">
                      {product.options.map((o) => (
                        <th key={o.name} className="py-2 pr-3">{o.name}</th>
                      ))}
                      <th className="py-2 pr-3">Preço</th>
                      <th className="py-2 pr-3">De (riscado)</th>
                      <th className="py-2 pr-3">Estoque</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.variants.map((v, i) => (
                      <tr key={v.id} className="border-b last:border-0">
                        {product.options.map((o) => (
                          <td key={o.name} className="py-2 pr-3 font-medium text-gray-800">
                            {v.selectedOptions.find((s) => s.name === o.name)?.value ?? "—"}
                          </td>
                        ))}
                        <td className="py-2 pr-3">
                          <input className={`${input} w-28`} value={v.price} onChange={(e) => updateVariant(i, "price", e.target.value)} />
                        </td>
                        <td className="py-2 pr-3">
                          <input className={`${input} w-28`} value={v.compareAtPrice} placeholder="—" onChange={(e) => updateVariant(i, "compareAtPrice", e.target.value)} />
                        </td>
                        <td className={`py-2 pr-3 ${v.inventoryQuantity <= 0 ? "text-red-600" : "text-gray-700"}`}>{v.inventoryQuantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {product.options.length > 0 && (
                <div className="mt-4 rounded-lg bg-gray-50 p-4">
                  <h3 className="mb-2 text-sm font-medium text-gray-800">Adicionar variante (ex.: novo tamanho)</h3>
                  <div className="flex flex-wrap items-end gap-3">
                    {product.options.map((o) => (
                      <div key={o.name}>
                        <label className={label}>{o.name}</label>
                        <input
                          className={`${input} w-32`}
                          list={`opt-${o.name}`}
                          value={newVariant[o.name] ?? ""}
                          onChange={(e) => setNewVariant({ ...newVariant, [o.name]: e.target.value })}
                        />
                        <datalist id={`opt-${o.name}`}>
                          {o.values.map((val) => (
                            <option key={val} value={val} />
                          ))}
                        </datalist>
                      </div>
                    ))}
                    <div>
                      <label className={label}>Preço</label>
                      <input className={`${input} w-28`} value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="199.90" />
                    </div>
                    <button onClick={addVariant} disabled={saving} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100 disabled:opacity-50">
                      criar variante
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Um valor novo (ex.: tamanho "GG") é criado na opção automaticamente. O estoque da nova variante começa em zero: ajuste na Shopify.
                  </p>
                </div>
              )}
            </section>

            {/* Imagens */}
            <section className="rounded-lg border border-gray-200 bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Imagens</h2>
                <a href={shopifyUrl(product.id)} target="_blank" rel="noopener noreferrer" className="text-sm text-gray-600 underline hover:text-black">
                  gerenciar imagens na Shopify
                </a>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {product.images.map((image, index) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={image.id ?? index} src={image.src} alt={image.altText} className="aspect-square w-full rounded-lg border border-gray-200 object-cover" />
                ))}
                {product.images.length === 0 && <p className="text-sm text-gray-500">Sem imagens.</p>}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-lg border border-gray-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">Status</h2>
              <select className={input} value={product.status} onChange={(e) => update("status", e.target.value)}>
                <option value="active">Ativo</option>
                <option value="draft">Rascunho</option>
                <option value="archived">Arquivado</option>
              </select>
            </section>

            <section className="rounded-lg border border-gray-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">Na Shopify</h2>
              <p className="mb-3 text-sm text-gray-600">Estoque, imagens, novas opções, SKU, peso e duplicar/excluir ficam no admin da Shopify.</p>
              <a href={shopifyUrl(product.id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-gray-800 underline hover:text-black">
                abrir este produto na Shopify <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </section>

            <section className="rounded-lg border border-gray-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">Resumo</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-600">Variantes</span><span className="font-medium">{product.variants.length}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Imagens</span><span className="font-medium">{product.images.length}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Estoque total</span><span className="font-medium">{product.variants.reduce((n, v) => n + v.inventoryQuantity, 0)}</span></div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
