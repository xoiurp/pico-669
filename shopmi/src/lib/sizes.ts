// Ordem crescente de tamanhos: numéricos primeiro (36, 38, 40...), depois letras
// (PP, P, M, G, GG, XG, XGG...), depois o resto em ordem alfabética ("Único" no fim).
const LETTER_ORDER = ["PP", "P", "M", "G", "GG", "XG", "XGG", "XXG", "XXXG", "XS", "S", "L", "XL", "XXL", "XXXL"];

function rank(size: string): [number, number, string] {
  const s = size.trim().toUpperCase();
  const num = parseFloat(s.replace(",", "."));
  if (!Number.isNaN(num) && /^\d/.test(s)) return [0, num, s];
  const i = LETTER_ORDER.indexOf(s);
  if (i >= 0) return [1, i, s];
  return [2, 0, s];
}

export function compareSizes(a: string, b: string): number {
  const [ga, na, sa] = rank(a);
  const [gb, nb, sb] = rank(b);
  return ga - gb || na - nb || sa.localeCompare(sb);
}

export const sortSizes = <T extends string | { value: string }>(sizes: T[]): T[] =>
  [...sizes].sort((a, b) => compareSizes(typeof a === "string" ? a : a.value, typeof b === "string" ? b : b.value));
