"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCreatorProfile } from "@/lib/current-user";

export async function saveBrand(brandId: string) {
  const { profile } = await requireCreatorProfile();
  if (!profile) return;

  await prisma.savedBrand.upsert({
    where: { creatorProfileId_brandId: { creatorProfileId: profile.id, brandId } },
    create: { creatorProfileId: profile.id, brandId },
    update: {},
  });

  await prisma.outreach.upsert({
    where: { creatorProfileId_brandId: { creatorProfileId: profile.id, brandId } },
    create: { creatorProfileId: profile.id, brandId, status: "SAVED" },
    update: {},
  });

  revalidatePath("/brands");
  revalidatePath("/crm");
  revalidatePath("/dashboard");
}
