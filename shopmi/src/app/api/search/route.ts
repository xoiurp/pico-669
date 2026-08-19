import type { NextRequest } from "next/server";
import { searchProducts } from "@/lib/shopify";
import { toCardProduct } from "@/lib/products";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return Response.json({ products: [] });
  const res = await searchProducts({ queryText: q, first: 12 });
  const products = res.edges.map((e) => toCardProduct(e.node)).filter((p) => p.image);
  return Response.json({ products });
}
