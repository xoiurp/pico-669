"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft } from "lucide-react";

// Áreas editáveis do site; cada uma tem sua página em /admin/conteudo/<slug>.
export const CONTENT_AREAS = [
  { slug: "home", label: "home" },
  { slug: "navegacao", label: "navegação" },
  { slug: "colecoes", label: "coleções" },
  { slug: "paginas", label: "páginas" },
  { slug: "ajustes", label: "ajustes" },
  { slug: "assistente", label: "assistente ✨" },
] as const;

/** Casca das páginas /admin/conteudo/*: exige sessão ADMIN e mostra a barra com as áreas. */
export default function AdminContentShell({ current, children }: { current: string; children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "loading") return;
    if (!session || session.user.role !== "ADMIN") router.push("/admin/signin");
  }, [session, status, router]);

  if (status === "loading" || session?.user.role !== "ADMIN") {
    return <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">carregando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center gap-3 border-b bg-white px-6 py-3 text-sm">
        <Link prefetch={false} href="/admin/dashboard" className="inline-flex items-center gap-1 text-gray-600 hover:text-black">
          <ArrowLeft className="h-4 w-4" /> dashboard
        </Link>
        <span className="text-gray-300">/</span>
        <span className="text-gray-800">conteúdo</span>
        <nav className="ml-4 flex gap-3">
          {CONTENT_AREAS.map((a) => (
            <Link prefetch={false}
              key={a.slug}
              href={`/admin/conteudo/${a.slug}`}
              className={a.slug === current ? "font-semibold text-black underline underline-offset-4" : "text-gray-600 hover:text-black"}
            >
              {a.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}
