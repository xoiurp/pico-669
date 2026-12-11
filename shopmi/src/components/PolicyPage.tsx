import Link from "next/link";

export interface PolicySection {
  title: string;
  paragraphs?: string[];
  list?: string[];
}

// Página institucional simples (trocas, envio…), no estilo about:blank da página de contato.
export function PolicyPage({ title, intro, sections }: { title: string; intro?: string; sections: PolicySection[] }) {
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[900px] px-4 pt-10 pb-20 sm:px-6 md:pt-16 lg:px-8">
        <nav className="mb-4">
          <ol className="flex items-center gap-1.5 text-[11px] lowercase tracking-wide text-grey">
            <li>
              <Link prefetch={false} href="/" className="transition-colors hover:text-black">
                home
              </Link>
            </li>
            <li className="text-nav-border">/</li>
            <li className="text-black">{title}</li>
          </ol>
        </nav>

        <h1 className="font-moderat lowercase text-3xl font-light tracking-tight text-black md:text-4xl">{title}</h1>
        {intro && <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-grey">{intro}</p>}

        <div className="mt-12 grid gap-10">
          {sections.map((s) => (
            <section key={s.title} className="grid gap-3 text-[13px] leading-relaxed text-black">
              <h2 className="font-moderat lowercase text-[14px]">{s.title}</h2>
              {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
              {s.list && (
                <ul className="list-disc space-y-1.5 pl-5">
                  {s.list.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-16 border-t border-nav-border pt-10 text-[13px] lowercase text-grey">
          ficou com alguma dúvida?{" "}
          <Link prefetch={false} href="/contato" className="text-black underline">
            fale com a gente
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
