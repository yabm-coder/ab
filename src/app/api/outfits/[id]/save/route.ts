import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: outfitId } = await params;

  const existing = await prisma.savedOutfit.findUnique({
    where: { userId_outfitId: { userId: session.user.id, outfitId } },
  });

  if (existing) {
    await prisma.savedOutfit.delete({ where: { id: existing.id } });
  } else {
    await prisma.savedOutfit.create({ data: { userId: session.user.id, outfitId } });
  }

  return NextResponse.json({ saved: !existing });
}
