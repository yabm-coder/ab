"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCreatorProfile } from "@/lib/current-user";
import { dealSchema } from "@/lib/validations";
import type { DealStatus } from "@prisma/client";

export async function createDeal(input: unknown) {
  const { profile } = await requireCreatorProfile();
  if (!profile) return { error: "Voltooi eerst je creatorprofiel" };

  const parsed = dealSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ongeldige gegevens" };
  }
  const data = parsed.data;

  const outreach = await prisma.outreach.findUnique({
    where: { creatorProfileId_brandId: { creatorProfileId: profile.id, brandId: data.brandId } },
  });

  await prisma.deal.create({
    data: {
      creatorProfileId: profile.id,
      brandId: data.brandId,
      outreachId: outreach?.id,
      status: data.status,
      value: data.value,
      dealDate: new Date(data.dealDate),
      description: data.description || "",
    },
  });

  revalidatePath("/deals");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateDealStatus(dealId: string, status: DealStatus) {
  const { profile } = await requireCreatorProfile();
  if (!profile) return;

  await prisma.deal.updateMany({
    where: { id: dealId, creatorProfileId: profile.id },
    data: { status },
  });

  revalidatePath("/deals");
  revalidatePath("/dashboard");
}
