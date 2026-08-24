import { prisma } from "@/lib/prisma";

export async function getWardrobe(userId: string) {
  return prisma.wardrobeItem.findMany({
    where: { userId },
    include: { category: true, product: { include: { brand: true, category: true } } },
    orderBy: { createdAt: "desc" },
  });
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
