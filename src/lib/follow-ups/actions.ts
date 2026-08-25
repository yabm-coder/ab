"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";

export async function markFollowUpSentAction(followUpId: string) {
  const user = await requireCurrentUser();

  const followUp = await prisma.followUp.findFirst({
    where: { id: followUpId, quote: { companyId: user.companyId } },
  });
  if (!followUp) throw new Error("Follow-up niet gevonden.");

  await prisma.followUp.update({
    where: { id: followUpId },
    data: { status: "VERZONDEN", sentAt: new Date() },
  });

  revalidatePath("/follow-ups");
  revalidatePath("/dashboard");
}
