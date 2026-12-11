"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type Anthropic from "@anthropic-ai/sdk";
import { Button } from "@/components/ui/button";
import { inputCls } from "./fields";

type Change = { key: string; summary: string };
type Bubble = { role: "user" | "assistant"; text: string; changes?: Change[]; error?: boolean };

// Para onde cada chave leva no painel (para conferir e reverter)
function editorFor(key: string) {
  if (key.startsWith("home")) return "/admin/conteudo/home";
  if (key === "header" || key === "brands") return "/admin/conteudo/navegacao";
  if (key === "settings") return "/admin/conteudo/ajustes";
  if (key.startsWith("collection:")) return "/admin/conteudo/colecoes";
  if (key.startsWith("page:")) return "/admin/conteudo/paginas";
  return "/admin/conteudo/home";
}

const SUGGESTIONS = [
  "Ative o botão de WhatsApp com o número 5519999999999",
  "Mude a cor dos botões para #0a3d62",
  "Coloque 'camisetas' como primeiro item do menu",
  "Troque o título do hero da home para 'nova coleção'",
  "Esconda a seção de newsletter da home",
];

/** Chat com o assistente de conteúdo (Claude API). O histórico fica no navegador. */
export default function AssistantChat() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [history, setHistory] = useState<Anthropic.MessageParam[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [bubbles]);

  const send = async (text: string) => {
    const msg = text.trim();
    if (!msg || busy) return;
    setInput("");
    setBubbles((b) => [...b, { role: "user", text: msg }]);
    setBusy(true);
    const messages: Anthropic.MessageParam[] = [...history, { role: "user", content: msg }];
    try {
      const res = await fetch("/api/admin/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });
      const raw = await res.text();
      let json: { text?: string; changes?: Change[]; history?: Anthropic.MessageParam[]; error?: string } = {};
      try {
        json = JSON.parse(raw);
      } catch {
        json = { error: `Resposta inválida (HTTP ${res.status})` };
      }
      if (!res.ok) throw new Error(json.error ?? `Falha (HTTP ${res.status})`);
      setHistory(json.history ?? messages);
      setBubbles((b) => [...b, { role: "assistant", text: json.text ?? "", changes: json.changes ?? [] }]);
    } catch (e) {
      setBubbles((b) => [...b, { role: "assistant", text: e instanceof Error ? e.message : "Falha", error: true }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col p-6" style={{ minHeight: "calc(100vh - 56px)" }}>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Assistente</h1>
          <p className="text-[12px] text-gray-500">
            Peça em português: textos, ordem do menu, seções da home, cores, WhatsApp, páginas. As alterações vão ao ar na hora e
            ficam no histórico de cada área para reverter.
          </p>
        </div>
        {bubbles.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setBubbles([]);
              setHistory([]);
            }}
            disabled={busy}
          >
            nova conversa
          </Button>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-lg border bg-white p-4">
        {bubbles.length === 0 && (
          <div className="text-[13px] text-gray-500">
            <p className="mb-2">Exemplos do que pedir:</p>
            <ul className="space-y-1">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button type="button" className="text-left underline hover:text-black" onClick={() => send(s)}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {bubbles.map((b, i) => (
          <div key={i} className={b.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-[13px] ${
                b.role === "user" ? "bg-black text-white" : b.error ? "bg-red-50 text-red-700" : "bg-gray-100 text-gray-900"
              }`}
            >
              {b.text}
              {b.changes && b.changes.length > 0 && (
                <ul className="mt-2 space-y-1 border-t border-gray-300 pt-2 text-[12px] text-gray-700">
                  {b.changes.map((c, j) => (
                    <li key={j}>
                      ✔ {c.summary || c.key} ·{" "}
                      <Link prefetch={false} href={editorFor(c.key)} className="underline">
                        conferir / reverter
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
        {busy && <p className="text-[12px] text-gray-500">trabalhando...</p>}
        <div ref={endRef} />
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          className={`${inputCls} h-11 flex-1`}
          placeholder="o que você quer mudar no site?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={busy}
          autoFocus
        />
        <Button type="submit" disabled={busy || !input.trim()}>
          enviar
        </Button>
      </form>
    </div>
  );
}
