"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { creatorProfileSchema } from "@/lib/validations";
import { toCsv } from "@/lib/list";

export async function updateProfile(input: unknown) {
  const user = await requireUser();
  const parsed = creatorProfileSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ongeldige gegevens" };
  }

  const data = parsed.data;

  await prisma.creatorProfile.update({
    where: { userId: user.id },
    data: {
      fullName: data.fullName,
      creatorName: data.creatorName,
      instagram: data.instagram || null,
      tiktok: data.tiktok || null,
      website: data.website || null,
      niche: data.niche,
      location: data.location,
      followers: data.followers,
      avgViews: data.avgViews,
      engagementRate: data.engagementRate,
      targetAudience: data.targetAudience || "",
      contentCategories: toCsv(data.contentCategories),
      desiredBrands: data.desiredBrands || "",
      desiredCollaborations: toCsv(data.desiredCollaborations),
    },
  });

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { ok: true };
}
