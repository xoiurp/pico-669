import Link from "next/link";

export interface TextSectionContent {
  lines: string[]; // 1ª linha = título (maiúsculas via .font-moderat); demais = texto corrido
  cta: string;
  href: string;
}

// Bloco título + texto + botão (como o module_text da referência about:blank,
// que fica entre o hero e a primeira vitrine).
export function TextSection({ textSection }: { textSection: TextSectionContent }) {
  const [title, ...body] = textSection.lines;
  return (
    <section className="px-[15px] py-[40px] lg:px-gutter lg:py-[120px]">
      <div className="mx-auto grid max-w-[620px] gap-3 text-[14px] leading-[1.4] lg:mx-0 lg:max-w-[760px] lg:gap-6 lg:text-[18px] lg:leading-[1.35]">
        <h2 className="font-moderat text-[14px] lg:text-[18px]">{title}</h2>
        {body.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
        <Link prefetch={false}
          href={textSection.href}
          className="btn mt-2 grid h-10 w-fit place-items-center border border-black bg-white px-[30px] text-[14px] lg:mt-3 lg:h-12 lg:px-10 lg:text-[15px] text-black transition-colors duration-200 hover:bg-black hover:text-white"
        >
          {textSection.cta}
        </Link>
      </div>
    </section>
  );
}
