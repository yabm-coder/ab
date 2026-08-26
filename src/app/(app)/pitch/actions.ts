"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCreatorProfile } from "@/lib/current-user";
import type { CollaborationType } from "@prisma/client";

export async function savePitchToCrm({
  brandId,
  collaborationType,
  content,
}: {
  brandId: string;
  collaborationType: CollaborationType;
  content: string;
}) {
  const { profile } = await requireCreatorProfile();
  if (!profile) return { error: "Voltooi eerst je creatorprofiel" };

  if (!content.trim()) {
    return { error: "Pitch mag niet leeg zijn" };
  }

  const pitch = await prisma.pitch.create({
    data: {
      creatorProfileId: profile.id,
      brandId,
      collaborationType,
      content,
    },
  });

  const existing = await prisma.outreach.findUnique({
    where: { creatorProfileId_brandId: { creatorProfileId: profile.id, brandId } },
  });

  if (existing) {
    await prisma.outreach.update({
      where: { id: existing.id },
      data: {
        pitchId: pitch.id,
        status: existing.status === "SAVED" ? "PITCH_READY" : existing.status,
      },
    });
  } else {
    await prisma.outreach.create({
      data: {
        creatorProfileId: profile.id,
        brandId,
        pitchId: pitch.id,
        status: "PITCH_READY",
      },
    });
  }

  revalidatePath("/crm");
  revalidatePath("/dashboard");
  revalidatePath("/pitch");

  return { ok: true, pitchId: pitch.id };
}
