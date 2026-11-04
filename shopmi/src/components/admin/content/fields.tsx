"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronUp, GripVertical, Trash2, Upload } from "lucide-react";
import { uploadMedia, type CollectionOption } from "./api";

// Campos e linha arrastável compartilhados pelos editores de conteúdo do admin.

export const inputCls =
  "h-9 w-full rounded border border-gray-300 bg-white px-2 text-[13px] text-black outline-none focus:border-black";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-[12px] text-gray-600">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}

export function TextField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function LinesField({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  rows?: number;
}) {
  return (
    <Field label={`${label} (uma por linha)`}>
      <textarea
        className={`${inputCls} py-1`}
        style={{ height: `${rows * 1.5 + 1}rem` }}
        value={value.join("\n")}
        onChange={(e) => onChange(e.target.value.split("\n"))}
      />
    </Field>
  );
}

export function CollectionField({
  label,
  value,
  collections,
  onChange,
}: {
  label: string;
  value: string;
  collections: CollectionOption[];
  onChange: (handle: string) => void;
}) {
  return (
    <Field label={label}>
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">— escolha —</option>
        {collections.map((c) => (
          <option key={c.handle} value={c.handle}>
            {c.title} ({c.handle})
          </option>
        ))}
        {value && !collections.some((c) => c.handle === value) && <option value={value}>{value}</option>}
      </select>
    </Field>
  );
}

export function MediaField({
  label,
  value,
  accept,
  onChange,
}: {
  label: string;
  value: string;
  accept: "image/*" | "video/*";
  onChange: (url: string, poster?: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      const up = await uploadMedia(file);
      onChange(up.url, up.poster);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Falha no upload");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Field label={label}>
      <div className="flex items-start gap-2">
        {value &&
          (accept === "image/*" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-16 w-24 shrink-0 rounded border object-cover" />
          ) : (
            <video src={value} className="h-16 w-24 shrink-0 rounded border object-cover" muted />
          ))}
        <div className="flex-1 space-y-1">
          <input
            className={inputCls}
            value={value}
            placeholder="URL ou envie um arquivo"
            onChange={(e) => onChange(e.target.value)}
          />
          <label className="inline-flex cursor-pointer items-center gap-1 text-[12px] text-gray-700 hover:text-black">
            <Upload className="h-3.5 w-3.5" />
            {busy ? "enviando..." : "enviar arquivo"}
            <input type="file" accept={accept} className="hidden" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {err && <p className="text-[12px] text-red-600">{err}</p>}
        </div>
      </div>
    </Field>
  );
}

/** Linha arrastável (dentro de um SortableContext) com cabeçalho e painel recolhível. */
export function SortableRow({
  id,
  kicker,
  title,
  dimmed,
  headerExtra,
  onRemove,
  children,
}: {
  id: string;
  kicker?: string;
  title: string;
  dimmed?: boolean;
  headerExtra?: React.ReactNode;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border bg-white ${isDragging ? "z-10 shadow-lg" : "shadow-sm"} ${dimmed ? "opacity-60" : ""}`}
    >
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          className="cursor-grab touch-none text-gray-400 hover:text-black active:cursor-grabbing"
          aria-label="arrastar para reordenar"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          {kicker && <div className="text-[11px] uppercase tracking-wide text-gray-500">{kicker}</div>}
          <div className="truncate text-[13px] text-black">{title}</div>
        </div>
        {headerExtra}
        <button type="button" onClick={() => setOpen(!open)} className="rounded p-1 text-gray-500 hover:bg-gray-100" aria-label={open ? "recolher" : "editar"}>
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        <button type="button" onClick={onRemove} className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600" aria-label="remover">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {open && <div className="border-t px-3 py-3">{children}</div>}
    </div>
  );
}

export function Notice({ msg }: { msg: { kind: "ok" | "err"; text: string } | null }) {
  if (!msg) return null;
  return (
    <p className={`mb-3 rounded px-3 py-2 text-[13px] ${msg.kind === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
      {msg.text}
    </p>
  );
}
