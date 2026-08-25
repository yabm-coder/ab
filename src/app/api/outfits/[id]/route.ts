import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireOwner(id: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };

  const outfit = await prisma.outfit.findUnique({ where: { id } });
  if (!outfit) return { error: NextResponse.json({ error: "Not found" }, { status: 404 }) };
  if (outfit.ownerId !== session.user.id) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { outfit };
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { outfit, error } = await requireOwner(id);
  if (error) return error;

  await prisma.outfit.delete({ where: { id: outfit!.id } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { outfit, error } = await requireOwner(id);
  if (error) return error;

  const body = await req.json().catch(() => ({}));
  if (typeof body.isPublic !== "boolean") {
    return NextResponse.json({ error: "isPublic must be a boolean" }, { status: 400 });
  }

  const updated = await prisma.outfit.update({
    where: { id: outfit!.id },
    data: { isPublic: body.isPublic },
  });
  return NextResponse.json({ outfit: updated });
}
