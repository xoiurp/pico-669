import { Logo } from "@/components/icons";

export function Footer() {
  return (
    <footer className="grid place-items-center gap-6 py-[120px]">
      <Logo role="img" aria-label="pico" className="h-6 w-auto" />
      <a
        href="https://www.instagram.com/pico.996"
        target="_blank"
        rel="noopener noreferrer"
        className="text-[12px] text-grey transition-colors hover:text-black"
      >
        instagram
      </a>
    </footer>
  );
}

export default Footer;
