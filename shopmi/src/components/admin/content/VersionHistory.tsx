"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type Version = { id: string; savedAt: string; savedBy: string | null };

/**
 * Versões anteriores de uma chave de conteúdo, com "restaurar". `refreshKey`
 * muda sempre que o editor publica, para recarregar a lista. `onRestored`
 * avisa o editor para recarregar o conteúdo.
 */
export default function VersionHistory({
  contentKey,
  label,
  refreshKey = 0,
  onRestored,
}: {
  contentKey: string;
  label?: string;
  refreshKey?: number;
  onRestored: () => void;
}) {
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/content/${contentKey}/versions`);
      const json = await res.json();
      setVersions(res.ok ? json.versions : []);
    } catch {
      setVersions([]);
    }
  }, [contentKey]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const restore = async (v: Version) => {
    if (!window.confirm(`Restaurar a versão de ${fmt(v.savedAt)}? A versão atual fica no histórico.`)) return;
    setBusy(v.id);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/content/${contentKey}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId: v.id }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Falha ao restaurar");
      await load();
      onRestored();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Falha ao restaurar");
    } finally {
      setBusy(null);
    }
  };

  if (!versions || versions.length === 0) return null;

  return (
    <section className="mt-8 rounded-lg border bg-white p-4">
      <h2 className="mb-2 text-sm font-semibold text-gray-800">histórico{label ? ` · ${label}` : ""}</h2>
      {err && <p className="mb-2 text-[12px] text-red-600">{err}</p>}
      <ul className="divide-y text-[12px] text-gray-700">
        {versions.map((v) => (
          <li key={v.id} className="flex items-center justify-between gap-3 py-2">
            <span>
              {fmt(v.savedAt)}
              {v.savedBy && <span className="text-gray-500"> · {v.savedBy}</span>}
            </span>
            <Button variant="outline" size="sm" disabled={!!busy} onClick={() => restore(v)}>
              {busy === v.id ? "restaurando..." : "restaurar"}
            </Button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-gray-500">Cada publicação guarda a versão anterior (últimas 20).</p>
    </section>
  );
}

const fmt = (iso: string) => new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
