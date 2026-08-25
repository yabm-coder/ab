"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { productPlaceholder } from "@/lib/placeholder";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Redirects back to the given admin page with a friendly error message. */
function failWith(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function describePrismaError(e: unknown, entity: string, blockedByEntity: string) {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") return `A ${entity} with that name already exists.`;
    if (e.code === "P2003" || e.code === "P2014") {
      return `Can't delete — one or more ${blockedByEntity} still reference this ${entity}.`;
    }
  }
  return `Something went wrong. Please try again.`;
}

export async function createBrand(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const tier = String(formData.get("tier") ?? "budget");
  if (!name) failWith("/admin/brands", "Brand name is required.");

  try {
    await prisma.brand.create({ data: { name, slug: slugify(name), tier } });
  } catch (e) {
    failWith("/admin/brands", describePrismaError(e, "brand", "products"));
  }
  revalidatePath("/admin/brands");
}

export async function deleteBrand(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  try {
    await prisma.brand.delete({ where: { id } });
  } catch (e) {
    failWith("/admin/brands", describePrismaError(e, "brand", "products"));
  }
  revalidatePath("/admin/brands");
}

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const zone = String(formData.get("zone") ?? "top");
  if (!name) failWith("/admin/categories", "Category name is required.");

  try {
    await prisma.category.create({ data: { name, slug: slugify(name), zone } });
  } catch (e) {
    failWith("/admin/categories", describePrismaError(e, "category", "products"));
  }
  revalidatePath("/admin/categories");
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  try {
    await prisma.category.delete({ where: { id } });
  } catch (e) {
    failWith("/admin/categories", describePrismaError(e, "category", "products"));
  }
  revalidatePath("/admin/categories");
}

export async function createProduct(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const brandId = String(formData.get("brandId"));
  const categoryId = String(formData.get("categoryId"));
  const price = Number(formData.get("price"));
  const color = String(formData.get("color") ?? "Black");
  const description = String(formData.get("description") ?? "");
  const gender = String(formData.get("gender") ?? "unisex");
  if (!name || !brandId || !categoryId || !price || price <= 0) {
    failWith("/admin/products", "Name, brand, category and a price above 0 are required.");
  }

  const brand = await prisma.brand.findUnique({ where: { id: brandId } });
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!brand || !category) failWith("/admin/products", "Select a valid brand and category.");

  try {
    await prisma.product.create({
      data: {
        name,
        brandId,
        categoryId,
        price,
        color,
        description: description || `${name} from ${brand.name}.`,
        gender,
        source: "demo",
        imageUrl: productPlaceholder({ brand: brand.name, productName: name, category: category.slug, color }),
      },
    });
  } catch (e) {
    failWith("/admin/products", describePrismaError(e, "product", "outfits"));
  }
  revalidatePath("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  try {
    await prisma.product.delete({ where: { id } });
  } catch (e) {
    failWith("/admin/products", describePrismaError(e, "product", "outfits or wardrobes"));
  }
  revalidatePath("/admin/products");
}

export async function toggleOutfitPublic(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const outfit = await prisma.outfit.findUnique({ where: { id } });
  if (!outfit) failWith("/admin/outfits", "Outfit not found.");
  await prisma.outfit.update({ where: { id }, data: { isPublic: !outfit.isPublic } });
  revalidatePath("/admin/outfits");
}

export async function deleteOutfit(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  try {
    await prisma.outfit.delete({ where: { id } });
  } catch {
    failWith("/admin/outfits", "Something went wrong. Please try again.");
  }
  revalidatePath("/admin/outfits");
}

export async function setUserRole(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get("id"));
  const role = String(formData.get("role"));
  if (id === session.user.id) failWith("/admin/users", "You can't change your own admin role.");
  try {
    await prisma.user.update({ where: { id }, data: { role } });
  } catch {
    failWith("/admin/users", "Something went wrong. Please try again.");
  }
  revalidatePath("/admin/users");
}
