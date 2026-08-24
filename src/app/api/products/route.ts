import { NextResponse } from "next/server";
import { getProducts } from "@/lib/products";

// Serves the cached product catalog (currently demo data; Fase 3 swaps the
// underlying data-access layer for a synced Awin Product Feed table without
// changing this contract).
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const brandSlugs = searchParams.get("brands")?.split(",").filter(Boolean);
  const categorySlugs = searchParams.get("categories")?.split(",").filter(Boolean);
  const styleSlugs = searchParams.get("styles")?.split(",").filter(Boolean);
  const colors = searchParams.get("colors")?.split(",").filter(Boolean);
  const gender = searchParams.get("gender") ?? undefined;
  const tier = searchParams.get("tier") ?? undefined;
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const trending = searchParams.get("trending") === "true";
  const isNew = searchParams.get("new") === "true";
  const query = searchParams.get("q") ?? undefined;
  const limit = searchParams.get("limit");

  const products = await getProducts({
    brandSlugs,
    categorySlugs,
    styleSlugs,
    colors,
    gender,
    tier,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    trending,
    isNew,
    query,
    limit: limit ? Number(limit) : undefined,
  });

  return NextResponse.json({ products });
}
