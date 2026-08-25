import { prisma } from "@/lib/prisma";
import type { BuilderItem } from "@/lib/types";

export async function getWardrobe(userId: string) {
  return prisma.wardrobeItem.findMany({
    where: { userId },
    include: { category: true, product: { include: { brand: true, category: true } } },
    orderBy: { createdAt: "desc" },
  });
}

/** Wardrobe items shaped for the Outfit Builder — only ones with a known zone can be placed. */
export async function getWardrobeBuilderItems(userId: string): Promise<BuilderItem[]> {
  const items = await prisma.wardrobeItem.findMany({
    where: { userId },
    include: { category: true, product: { include: { category: true } } },
    orderBy: { createdAt: "desc" },
  });

  return items
    .map((item): BuilderItem | null => {
      const zone = item.category?.zone ?? item.product?.category.zone;
      if (!zone) return null;
      return {
        id: item.id,
        source: "wardrobe",
        name: item.product?.name ?? `${item.brand} ${item.color}`.trim(),
        brand: item.brand,
        price: item.price ?? 0,
        currency: "EUR",
        color: item.color,
        image: item.imageUrl ?? item.product?.imageUrl ?? null,
        zone,
        styleTags: [],
      };
    })
    .filter((i): i is BuilderItem => i !== null);
}

export async function countCombinableWardrobeItems(userId: string, excludeZone: string) {
  return prisma.wardrobeItem.count({
    where: {
      userId,
      OR: [{ category: { zone: { not: excludeZone } } }, { category: null }],
    },
  });
}

export async function isProductInWardrobe(userId: string, productId: string) {
  const item = await prisma.wardrobeItem.findFirst({ where: { userId, productId } });
  return Boolean(item);
}
