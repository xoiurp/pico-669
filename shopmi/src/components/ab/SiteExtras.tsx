import { THEME_COLOR_KEYS, type SiteSettings } from "@/types/storefront";

/** Sobrescreve as variáveis de cor do :root com o que o admin salvou em "settings". */
export function ThemeStyle({ colors }: { colors?: SiteSettings["colors"] }) {
  const rules = THEME_COLOR_KEYS.filter((k) => colors?.[k] && /^#[0-9a-f]{3,8}$/i.test(colors[k]!))
    .map((k) => `--${k}:${colors![k]};`)
    .join("");
  if (!rules) return null;
  return <style dangerouslySetInnerHTML={{ __html: `:root{${rules}}` }} />;
}

/** Botão flutuante de WhatsApp (só quando ligado nos ajustes). */
export function WhatsAppButton({ whatsapp }: { whatsapp?: SiteSettings["whatsapp"] }) {
  const number = (whatsapp?.number ?? "").replace(/\D/g, "");
  if (!whatsapp?.enabled || !number) return null;
  const href = `https://wa.me/${number}${whatsapp.message ? `?text=${encodeURIComponent(whatsapp.message)}` : ""}`;
  const side = whatsapp.position === "left" ? "left-4" : "right-4";
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="falar no whatsapp"
      className={`fixed bottom-4 ${side} z-40 grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
        <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" />
      </svg>
    </a>
  );
}
