import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().min(1).max(80),
  isPublic: z.boolean().default(false),
  items: z
    .array(z.object({ source: z.enum(["catalog", "wardrobe"]), id: z.string(), zone: z.string() }))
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

  const productIds = items.filter((i) => i.source === "catalog").map((i) => i.id);
  const wardrobeIds = items.filter((i) => i.source === "wardrobe").map((i) => i.id);

  const [products, wardrobeItems] = await Promise.all([
    productIds.length
      ? prisma.product.findMany({ where: { id: { in: productIds } }, include: { styles: true } })
      : [],
    wardrobeIds.length
      ? prisma.wardrobeItem.findMany({ where: { id: { in: wardrobeIds } } })
      : [],
  ]);

  if (products.length !== productIds.length || wardrobeItems.length !== wardrobeIds.length) {
    return NextResponse.json({ error: "One or more items no longer exist" }, { status: 400 });
  }
  // A wardrobe item can only be placed by its owner — otherwise anyone could
  // build a public outfit out of another user's private closet.
  if (wardrobeItems.some((w) => w.userId !== session.user.id)) {
    return NextResponse.json({ error: "One or more wardrobe items aren't yours" }, { status: 403 });
  }

  const productById = new Map(products.map((p) => [p.id, p]));
  const wardrobeById = new Map(wardrobeItems.map((w) => [w.id, w]));

  const totalPrice =
    products.reduce((sum, p) => sum + p.price, 0) +
    wardrobeItems.reduce((sum, w) => sum + (w.price ?? 0), 0);

  let compatibility = 0;
  if (items.length >= 2) {
    const tagSets = products.map((p) => new Set(p.styles.map((s) => s.styleId)));
    // wardrobe items have no known style tags — they contribute an empty
    // set, which is a neutral (not artificially high or low) contribution.
    for (let i = 0; i < wardrobeItems.length; i++) tagSets.push(new Set());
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
  } else if (items.length === 1) {
    compatibility = 60;
  }

  const firstItem = items[0];
  const coverImageUrl =
    firstItem.source === "catalog"
      ? productById.get(firstItem.id)?.imageUrl
      : (wardrobeById.get(firstItem.id)?.imageUrl ?? undefined);

  const outfit = await prisma.outfit.create({
    data: {
      name,
      ownerId: session.user.id,
      isPublic,
      totalPrice,
      compatibility,
      coverImageUrl,
      items: {
        create: items.map((i) =>
          i.source === "catalog"
            ? { productId: i.id, zone: i.zone }
            : { wardrobeItemId: i.id, zone: i.zone }
        ),
      },
    },
  });

  return NextResponse.json({ outfit });
}
