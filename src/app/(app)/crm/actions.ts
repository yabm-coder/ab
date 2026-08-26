"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCreatorProfile } from "@/lib/current-user";
import { outreachUpdateSchema } from "@/lib/validations";

export async function updateOutreach(input: unknown) {
  const { profile } = await requireCreatorProfile();
  if (!profile) return { error: "Voltooi eerst je creatorprofiel" };

  const parsed = outreachUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ongeldige gegevens" };
  }
  const data = parsed.data;

  const outreach = await prisma.outreach.findFirst({
    where: { id: data.outreachId, creatorProfileId: profile.id },
  });
  if (!outreach) return { error: "Contact niet gevonden" };

  await prisma.outreach.update({
    where: { id: outreach.id },
    data: {
      status: data.status ?? outreach.status,
      notes: data.notes ?? outreach.notes,
      lastContactAt: data.lastContactAt ? new Date(data.lastContactAt) : outreach.lastContactAt,
      dealValue: data.dealValue ?? outreach.dealValue,
    },
  });

  if (data.nextFollowUpAt) {
    const pending = await prisma.followUp.findFirst({
      where: { outreachId: outreach.id, completed: false },
      orderBy: { dueDate: "asc" },
    });
    if (pending) {
      await prisma.followUp.update({
        where: { id: pending.id },
        data: { dueDate: new Date(data.nextFollowUpAt) },
      });
    } else {
      await prisma.followUp.create({
        data: { outreachId: outreach.id, dueDate: new Date(data.nextFollowUpAt) },
      });
    }
  }

  revalidatePath("/crm");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function addBrandToCrm(brandId: string) {
  const { profile } = await requireCreatorProfile();
  if (!profile) return;

  await prisma.outreach.upsert({
    where: { creatorProfileId_brandId: { creatorProfileId: profile.id, brandId } },
    create: { creatorProfileId: profile.id, brandId, status: "SAVED" },
    update: {},
  });
  await prisma.savedBrand.upsert({
    where: { creatorProfileId_brandId: { creatorProfileId: profile.id, brandId } },
    create: { creatorProfileId: profile.id, brandId },
    update: {},
  });

  revalidatePath("/crm");
  revalidatePath("/dashboard");
}
