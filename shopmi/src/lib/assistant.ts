import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "@/lib/db";
import { setContent } from "@/lib/content";
import { getCollections } from "@/lib/shopify";
import { brand } from "@/brand";
import { defaultHome, defaultHeader } from "@/data/home";
import { defaultBrands } from "@/data/brands";
import { defaultPages } from "@/data/policies";
import { defaultSettings } from "@/data/settings";
import { THEME_COLOR_KEYS } from "@/types/storefront";

/**
 * Assistente do admin: conversa com a Claude API e edita o conteúdo do site
 * pelas mesmas chaves do painel (home, header, brands, settings, collection:*,
 * page:*). Toda gravação passa por setContent, então fica no histórico e pode
 * ser revertida em /admin/conteudo/*.
 */
const MODEL = "claude-opus-5-5";
const MAX_TURNS = 12;

const DEFAULTS: Record<string, unknown> = {
  home: defaultHome,
  header: defaultHeader,
  brands: defaultBrands,
  settings: defaultSettings,
  "page:faq": defaultPages.faq,
  "page:contato": defaultPages.contato,
  "page:termos": defaultPages.termos,
  "page:privacidade": defaultPages.privacidade,
};
const KEY_RE = /^(home|home:draft|header|brands|settings|page:(faq|contato|termos|privacidade)|collection:[a-z0-9-]+)$/;

const SYSTEM = `Você é o assistente de conteúdo da loja ${brand.name} (${brand.siteUrl}). Você conversa em português com o dono da loja, que não é técnico, e faz as alterações que ele pede no site usando as ferramentas. Seja direto: faça, depois diga em uma ou duas frases o que mudou e onde conferir. Não invente campos; leia o conteúdo atual antes de gravar e grave o objeto completo com a alteração aplicada. Se o pedido for ambíguo ou destrutivo (apagar seções, trocar todas as cores), pergunte antes.

Chaves de conteúdo (read_content / write_content):
- "home": { blocks: HomeBlock[] } — seções da home em ordem. Tipos de bloco: hero {image, mobileImage?, heading, sub, cta, href}, products {collectionHandle, href}, text {lines[], cta, href}, video {heading, sub?, href, video, poster}, newsletter {heading, perks[], disclaimer}. Todo bloco tem id (string única) e enabled (boolean). Reordenar = mudar a ordem do array. Esconder = enabled:false.
- "header": { announcements: string[], announcementHref, nav: NavItem[], mobileNav: NavItem[], megaMenus: Record<label, MegaMenuConfig> } — NavItem {label, href, tag?}. Itens do menu desktop em "nav"; a ordem do array é a ordem na tela. megaMenus é opcional por label: {type:"links", columns:[{title, links:[{label, href}]}], featuredHandles:[]} | {type:"products", collectionHandle, viewAllHref, fallbackNewest?} | {type:"brands", brands:[{label, href, logo?}]}.
- "brands": { brands: [{label, handle}] } — barra de marcas nas páginas de coleção de marca.
- "settings": { whatsapp?: {enabled, number (só dígitos com DDI 55), message?, position?: "right"|"left"}, colors?: {chave: "#hex"} } — chaves de cor permitidas: ${THEME_COLOR_KEYS.join(", ")}. "brand-dark" é a cor dos botões e destaques; "background"/"foreground" são fundo e texto da página; "announcement" é a barra de anúncios.
- "collection:<handle>": { title?, subtitle?, cover?, body?, defaultSort?, seoTitle?, seoDescription? } — página /shop/<handle>; campos vazios usam a Shopify. Use list_collections para descobrir handles.
- "page:faq" | "page:contato" | "page:termos" | "page:privacidade": { title, subtitle, categories: [{title, items:[{question, answer}]}], cta?: {heading, text} }.

Links internos: /shop/<handle> (coleção), /product/<handle>, /faq, /contato, /termos, /privacidade. Imagens: use URLs já existentes (CDN da Shopify ou /images/...); você não faz upload — se precisar de uma foto nova, peça ao dono para enviar pelo painel em /admin/conteudo/home e diga em qual bloco. Produtos, preços e estoque ficam na Shopify, não aqui.`;

const tools: Anthropic.Tool[] = [
  {
    name: "read_content",
    description: "Lê o conteúdo atual de uma chave (o publicado; se nada foi publicado, o padrão do código).",
    input_schema: { type: "object", properties: { key: { type: "string" } }, required: ["key"], additionalProperties: false },
    strict: true,
  },
  {
    name: "write_content",
    description: "Publica o conteúdo completo de uma chave no site ao vivo (a versão anterior fica no histórico). Envie no campo data o objeto inteiro já alterado, serializado em JSON.",
    input_schema: {
      type: "object",
      properties: {
        key: { type: "string" },
        data: { type: "string", description: "o objeto completo da chave, serializado em JSON" },
        summary: { type: "string", description: "frase curta do que mudou" },
      },
      required: ["key", "data", "summary"],
      additionalProperties: false,
    },
    strict: true,
  },
  {
    name: "list_collections",
    description: "Lista as coleções da Shopify (título e handle) para montar links, menus e seções.",
    input_schema: { type: "object", properties: {}, additionalProperties: false },
    strict: true,
  },
];

export interface AssistantChange {
  key: string;
  summary: string;
}

async function readContent(key: string) {
  const row = await prisma.siteContent.findUnique({ where: { key } });
  if (row) return { key, source: "publicado", data: row.data };
  if (key in DEFAULTS) return { key, source: "padrão do código", data: DEFAULTS[key] };
  return { key, source: "vazio (usa a Shopify)", data: {} };
}

async function runTool(name: string, input: Record<string, unknown>, user: string | null | undefined, changes: AssistantChange[]) {
  if (name === "read_content") {
    const key = String(input.key);
    if (!KEY_RE.test(key)) return { error: `chave inválida: ${key}` };
    return readContent(key);
  }
  if (name === "write_content") {
    const key = String(input.key);
    if (!KEY_RE.test(key)) return { error: `chave inválida: ${key}` };
    let data: unknown;
    try {
      data = typeof input.data === "string" ? JSON.parse(input.data) : input.data;
    } catch {
      return { error: "data deve ser um JSON válido" };
    }
    if (!data || typeof data !== "object") return { error: "data deve ser um objeto JSON" };
    await setContent(key, data, user ? `assistente (${user})` : "assistente");
    changes.push({ key, summary: String(input.summary ?? "") });
    return { ok: true, key };
  }
  if (name === "list_collections") {
    const cols = await getCollections();
    return cols.map((c) => ({ title: c.title, handle: c.handle }));
  }
  return { error: `ferramenta desconhecida: ${name}` };
}

/** Roda uma rodada da conversa: devolve a resposta final e as alterações feitas. */
export async function runAssistant(messages: Anthropic.MessageParam[], user?: string | null) {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY não configurada");
  const client = new Anthropic();
  const history: Anthropic.MessageParam[] = [...messages];
  const changes: AssistantChange[] = [];

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 16000,
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      tools,
      messages: history,
    });

    history.push({ role: "assistant", content: response.content });

    if (response.stop_reason === "refusal") {
      return { text: "Não consigo atender esse pedido.", changes, history };
    }
    if (response.stop_reason !== "tool_use") {
      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();
      return { text: text || "Feito.", changes, history };
    }

    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type !== "tool_use") continue;
      let content: string;
      let isError = false;
      try {
        content = JSON.stringify(await runTool(block.name, block.input as Record<string, unknown>, user, changes));
      } catch (e) {
        content = e instanceof Error ? e.message : "falha na ferramenta";
        isError = true;
      }
      results.push({ type: "tool_result", tool_use_id: block.id, content, is_error: isError || undefined });
    }
    history.push({ role: "user", content: results });
  }

  return { text: "Parei antes de terminar: o pedido exigiu passos demais. Tente dividir em partes.", changes, history };
}
