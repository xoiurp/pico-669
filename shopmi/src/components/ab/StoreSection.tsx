import Image from "next/image";
import { store } from "@/data/home";
import { brand } from "@/brand";

// Bloco da loja física na home: texto + horários à esquerda, foto à direita (empilha no mobile).
export function StoreSection() {
  return (
    <section className="grid gap-8 px-[15px] py-[40px] lg:grid-cols-2 lg:items-start lg:gap-12 lg:px-gutter lg:py-[120px]">
      <div className="grid max-w-[480px] gap-6 text-[14px] leading-[1.6] lg:text-[16px]">
        <p className="text-[12px] uppercase tracking-[.04em] text-grey">{store.label}</p>
        <h2 className="font-moderat text-[28px] leading-[1.1] lg:text-[36px]">{store.title}</h2>
        {store.text.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
        <p>
          {brand.address}
          <br />
          <a href={store.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:opacity-60">
            como chegar
          </a>
        </p>
        <dl className="mt-4 grid gap-4">
          {store.hours.map((h) => (
            <div key={h.days}>
              <dt className="font-moderat">{h.days}</dt>
              <dd>{h.time}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="relative aspect-[1366/768] w-full overflow-hidden bg-placeholder">
        <Image src={store.image} alt={`Loja ${brand.name}`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      </div>
    </section>
  );
}
