import { prisma } from "@/lib/prisma";
import type { OutfitCardData } from "@/components/product/OutfitCard";

const outfitInclude = {
  owner: true,
  items: {
    include: {
      product: { include: { brand: true } },
      wardrobeItem: true,
    },
  },
  likes: true,
  comments: { include: { user: true }, orderBy: { createdAt: "desc" as const } },
};

export type OutfitDetail = Awaited<ReturnType<typeof getOutfitById>>;

export function toOutfitCard(outfit: {
  id: string;
  name: string;
  coverImageUrl: string | null;
  totalPrice: number;
  likes: unknown[];
  isPublic: boolean;
  owner: { name: string | null; username: string };
  items: { product: { brand: { name: string } } | null; wardrobeItem: { brand: string } | null }[];
}): OutfitCardData {
  return {
    id: outfit.id,
    name: outfit.name,
    coverImageUrl: outfit.coverImageUrl,
    brands: [
      ...new Set(outfit.items.map((i) => i.product?.brand.name ?? i.wardrobeItem?.brand ?? "Yours")),
    ],
    totalPrice: outfit.totalPrice,
    likeCount: outfit.likes.length,
    creatorName: outfit.owner.name ?? outfit.owner.username,
    isPublic: outfit.isPublic,
  };
}

export async function getPopularOutfits(take = 8) {
  const outfits = await prisma.outfit.findMany({
    where: { isPublic: true },
    include: outfitInclude,
    take: 100,
  });
  return outfits
    .sort((a, b) => b.likes.length - a.likes.length)
    .slice(0, take)
    .map(toOutfitCard);
}

export async function getCommunityFeed(take = 30) {
  const outfits = await prisma.outfit.findMany({
    where: { isPublic: true },
    include: outfitInclude,
    orderBy: { createdAt: "desc" },
    take,
  });
  return outfits.map(toOutfitCard);
}

export async function getOutfitById(id: string) {
  return prisma.outfit.findUnique({
    where: { id },
    include: outfitInclude,
  });
}

export async function getOutfitsByOwner(ownerId: string) {
  const outfits = await prisma.outfit.findMany({
    where: { ownerId },
    include: outfitInclude,
    orderBy: { createdAt: "desc" },
  });
  return outfits.map(toOutfitCard);
}

export async function getSavedOutfits(userId: string) {
  const saved = await prisma.savedOutfit.findMany({
    where: { userId },
    include: { outfit: { include: outfitInclude } },
    orderBy: { createdAt: "desc" },
  });
  return saved.map((s) => toOutfitCard(s.outfit));
}
