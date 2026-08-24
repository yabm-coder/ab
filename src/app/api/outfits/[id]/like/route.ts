import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: outfitId } = await params;

  const existing = await prisma.like.findUnique({
    where: { userId_outfitId: { userId: session.user.id, outfitId } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { userId: session.user.id, outfitId } });
  }

  const count = await prisma.like.count({ where: { outfitId } });
  return NextResponse.json({ liked: !existing, count });
}
