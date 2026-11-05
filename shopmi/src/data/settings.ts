import type { SiteSettings } from "@/types/storefront";

// Padrão da chave "settings" (editável em /admin/conteudo/ajustes e pelo assistente).
// Sem WhatsApp e sem cores sobrescritas: o site usa o :root de globals.css.
export const defaultSettings: SiteSettings = {
  whatsapp: { enabled: false, number: "", message: "Olá! Vim pelo site.", position: "right" },
  colors: {},
};
