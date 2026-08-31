import { Instagram, Logo } from "@/components/icons";

export function Footer() {
  return (
    <footer className="grid place-items-center gap-6 py-[120px]">
      <Logo role="img" aria-label="pico" className="h-6 w-auto" />
      <a
        href="https://www.instagram.com/pico.996"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="instagram"
        className="text-grey transition-colors hover:text-black"
      >
        <Instagram className="h-5 w-5" />
      </a>
    </footer>
  );
}

export default Footer;
