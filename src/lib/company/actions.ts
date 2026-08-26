"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";
import type { FormState } from "@/lib/auth/actions";

const settingsSchema = z.object({
  name: z.string().min(2, "Bedrijfsnaam is verplicht."),
  trade: z.string().optional(),
  kvkNumber: z.string().optional(),
  address: z.string().optional(),
  postalCode: z.string().optional(),
  city: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Vul een geldig e-mailadres in.").optional().or(z.literal("")),
  iban: z.string().optional(),
  vatRate: z.coerce.number().min(0).max(100),
  followUpSchedule: z
    .string()
    .refine((val) => {
      const parts = val.split(",").map((p) => p.trim());
      return parts.every((p) => /^\d+$/.test(p));
    }, "Gebruik een kommagescheiden lijst van dagen, bv. 2,5,10"),
  quoteValidityDays: z.coerce.number().int().min(1).max(365),
  termsText: z.string().optional(),
});

export async function updateCompanySettingsAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await requireCurrentUser();

  const parsed = settingsSchema.safeParse({
    name: formData.get("name"),
    trade: formData.get("trade") || undefined,
    kvkNumber: formData.get("kvkNumber") || undefined,
    address: formData.get("address") || undefined,
    postalCode: formData.get("postalCode") || undefined,
    city: formData.get("city") || undefined,
    phone: formData.get("phone") || undefined,
    email: formData.get("email") || "",
    iban: formData.get("iban") || undefined,
    vatRate: formData.get("vatRate"),
    followUpSchedule: formData.get("followUpSchedule"),
    quoteValidityDays: formData.get("quoteValidityDays"),
    termsText: formData.get("termsText") || undefined,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { fieldErrors };
  }

  const schedule = JSON.stringify(
    parsed.data.followUpSchedule
      .split(",")
      .map((p) => Number(p.trim()))
      .sort((a, b) => a - b)
  );

  await prisma.company.update({
    where: { id: user.companyId },
    data: {
      name: parsed.data.name,
      trade: parsed.data.trade || null,
      kvkNumber: parsed.data.kvkNumber || null,
      address: parsed.data.address || null,
      postalCode: parsed.data.postalCode || null,
      city: parsed.data.city || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      iban: parsed.data.iban || null,
      vatRate: parsed.data.vatRate,
      followUpSchedule: schedule,
      quoteValidityDays: parsed.data.quoteValidityDays,
      termsText: parsed.data.termsText || null,
    },
  });

  revalidatePath("/instellingen");
  return { success: true };
}
