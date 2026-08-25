import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeCompatibility } from "@/lib/outfit-scoring";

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

  // wardrobe items have no known style tags — they contribute an empty
  // set, which is a neutral (not artificially high or low) contribution.
  const tagSets = [
    ...products.map((p) => p.styles.map((s) => s.styleId)),
    ...wardrobeItems.map(() => [] as string[]),
  ];
  const compatibility = computeCompatibility(tagSets);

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
