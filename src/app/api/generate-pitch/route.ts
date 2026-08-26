import { NextResponse } from "next/server";
import { startOfMonth } from "date-fns";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generatePitchSchema } from "@/lib/validations";
import { generatePitch } from "@/lib/ai/generate-pitch";
import { PLAN_LIMITS } from "@/lib/constants";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Niet ingelogd" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = generatePitchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ongeldige gegevens" },
      { status: 400 }
    );
  }

  const [profile, subscription] = await Promise.all([
    prisma.creatorProfile.findUnique({ where: { userId: session.user.id } }),
    prisma.subscription.findUnique({ where: { userId: session.user.id } }),
  ]);

  if (!profile) {
    return NextResponse.json({ error: "Voltooi eerst je creatorprofiel" }, { status: 400 });
  }

  const plan = subscription?.plan ?? "FREE";
  const limit = PLAN_LIMITS[plan].pitchesPerMonth;

  if (limit !== null) {
    const pitchesThisMonth = await prisma.pitch.count({
      where: { creatorProfileId: profile.id, createdAt: { gte: startOfMonth(new Date()) } },
    });
    if (pitchesThisMonth >= limit) {
      return NextResponse.json(
        {
          error: `Je hebt je limiet van ${limit} AI-pitches deze maand bereikt. Upgrade je plan voor meer pitches.`,
        },
        { status: 403 }
      );
    }
  }

  const brand = await prisma.brand.findUnique({ where: { id: parsed.data.brandId } });
  if (!brand) {
    return NextResponse.json({ error: "Merk niet gevonden" }, { status: 404 });
  }

  const result = await generatePitch({
    profile,
    brand,
    collaborationType: parsed.data.collaborationType,
    tone: parsed.data.tone,
  });

  return NextResponse.json(result);
}
