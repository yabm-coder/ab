import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  productId: z.string().optional(),
  brand: z.string().min(1),
  categorySlug: z.string().optional(),
  color: z.string().min(1),
  size: z.string().optional(),
  price: z.number().optional(),
  imageUrl: z.string().optional(),
  purchaseDate: z.string().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.wardrobeItem.findMany({
    where: { userId: session.user.id },
    include: { category: true, product: { include: { brand: true, category: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { productId, brand, categorySlug, color, size, price, imageUrl, purchaseDate } = parsed.data;

  const category = categorySlug
    ? await prisma.category.findUnique({ where: { slug: categorySlug } })
    : null;

  const item = await prisma.wardrobeItem.create({
    data: {
      userId: session.user.id,
      productId,
      brand,
      categoryId: category?.id,
      color,
      size,
      price,
      imageUrl,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
    },
  });

  return NextResponse.json({ item });
}
