import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().min(1).max(80),
  isPublic: z.boolean().default(false),
  items: z
    .array(z.object({ productId: z.string(), zone: z.string() }))
    .min(1)
    .max(20),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { name, isPublic, items } = parsed.data;

  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) } },
    include: { styles: true },
  });
  if (products.length !== items.length) {
    return NextResponse.json({ error: "One or more items no longer exist" }, { status: 400 });
  }

  const totalPrice = products.reduce((sum, p) => sum + p.price, 0);

  let compatibility = 0;
  if (products.length >= 2) {
    const tagSets = products.map((p) => new Set(p.styles.map((s) => s.styleId)));
    let overlapSum = 0;
    let pairs = 0;
    for (let i = 0; i < tagSets.length; i++) {
      for (let j = i + 1; j < tagSets.length; j++) {
        const a = tagSets[i];
        const b = tagSets[j];
        const intersection = [...a].filter((x) => b.has(x)).length;
        const union = new Set([...a, ...b]).size || 1;
        overlapSum += intersection / union;
        pairs++;
      }
    }
    const avg = pairs ? overlapSum / pairs : 0;
    compatibility = Math.round(45 + avg * 50);
  } else if (products.length === 1) {
    compatibility = 60;
  }

  const outfit = await prisma.outfit.create({
    data: {
      name,
      ownerId: session.user.id,
      isPublic,
      totalPrice,
      compatibility,
      coverImageUrl: products[0]?.imageUrl,
      items: {
        create: items.map((i) => ({ productId: i.productId, zone: i.zone })),
      },
    },
  });

  return NextResponse.json({ outfit });
}
