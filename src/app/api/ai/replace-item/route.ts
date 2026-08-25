import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getProducts, productToBuilderItem } from "@/lib/products";
import type { BuilderItem } from "@/lib/types";

// Deterministic, not AI-driven — "similar/cheaper/premium/different brand"
// are structured filters over the real catalog, not something that needs a
// model call (cheaper, faster, and avoids burning an AI request on every
// swap click).
const schema = z.object({
  zone: z.string().min(1),
  price: z.number().nonnegative(),
  brand: z.string().optional(),
  styleTags: z.array(z.string()).default([]),
  excludeId: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { zone, price, brand, styleTags, excludeId } = parsed.data;

  const pool = await getProducts({ zones: [zone], limit: 60 });
  const options = pool.filter((p) => p.id !== excludeId);

  const overlap = (tags: string[]) => tags.filter((t) => styleTags.includes(t)).length;

  const similar = [...options]
    .filter((p) => Math.abs(p.price - price) / Math.max(price, 1) <= 0.35)
    .sort((a, b) => overlap(b.styleTags) - overlap(a.styleTags) || Math.abs(a.price - price) - Math.abs(b.price - price))
    .slice(0, 3);

  const cheaper = [...options]
    .filter((p) => p.price < price)
    .sort((a, b) => b.price - a.price)
    .slice(0, 3);

  const premium = [...options]
    .filter((p) => p.price > price)
    .sort((a, b) => a.price - b.price)
    .slice(0, 3);

  const differentBrand = [...options]
    .filter((p) => (brand ? p.brand.toLowerCase() !== brand.toLowerCase() : true))
    .sort((a, b) => overlap(b.styleTags) - overlap(a.styleTags))
    .slice(0, 3);

  const toItems = (list: typeof options): BuilderItem[] => list.map(productToBuilderItem);

  return NextResponse.json({
    groups: {
      similar: toItems(similar),
      cheaper: toItems(cheaper),
      premium: toItems(premium),
      differentBrand: toItems(differentBrand),
    },
  });
}
