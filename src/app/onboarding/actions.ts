"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { creatorProfileSchema } from "@/lib/validations";
import { toCsv } from "@/lib/list";

export async function completeOnboarding(input: unknown) {
  const user = await requireUser();
  const parsed = creatorProfileSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ongeldige gegevens" };
  }

  const data = parsed.data;

  await prisma.creatorProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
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
      onboardingCompleted: true,
    },
    update: {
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
      onboardingCompleted: true,
    },
  });

  redirect("/dashboard");
}
