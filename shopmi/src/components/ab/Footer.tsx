import { Instagram, Logo } from "@/components/icons";
import { brand } from "@/brand";

export function Footer() {
  return (
    <footer className="relative z-10 grid place-items-center gap-6 bg-white py-[120px]">
      <Logo role="img" aria-label={brand.slug} className="h-6 w-auto" />
      <a
        href={brand.instagramUrl}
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
