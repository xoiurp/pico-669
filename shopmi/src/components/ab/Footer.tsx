import { Instagram, Logo } from "@/components/icons";
import { brand } from "@/brand";

export function Footer() {
  return (
    <footer className="grid place-items-center gap-6 py-[120px]">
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
