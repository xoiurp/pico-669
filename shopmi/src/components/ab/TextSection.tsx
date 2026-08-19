import Link from "next/link";

export interface TextSectionContent {
  lines: string[];
  cta: string;
  href: string;
}

export function TextSection({ textSection }: { textSection: TextSectionContent }) {
  return (
    <section className="grid place-content-center px-[15px] py-[80px] text-center lg:px-[30px] lg:py-[120px]">
      <div className="mx-auto max-w-[620px]">
        {textSection.lines.map((line, i) => (
          <p key={i} className="text-[17px] leading-[1.17] tracking-[-0.02em]">
            {line}
          </p>
        ))}
        <Link
          href={textSection.href}
          className="mx-auto mt-6 grid h-10 w-fit place-items-center border border-black bg-white px-[30px] text-[14px] text-black transition-colors duration-75 hover:bg-black hover:text-white"
        >
          {textSection.cta}
        </Link>
      </div>
    </section>
  );
}
