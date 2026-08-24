"use server";

import { revalidatePath } from "next/cache";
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

export async function createBrand(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const tier = String(formData.get("tier") ?? "budget");
  if (!name) return;
  await prisma.brand.create({ data: { name, slug: slugify(name), tier } });
  revalidatePath("/admin/brands");
}

export async function deleteBrand(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.brand.delete({ where: { id } }).catch(() => {});
  revalidatePath("/admin/brands");
}

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const zone = String(formData.get("zone") ?? "top");
  if (!name) return;
  await prisma.category.create({ data: { name, slug: slugify(name), zone } });
  revalidatePath("/admin/categories");
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.category.delete({ where: { id } }).catch(() => {});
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
  if (!name || !brandId || !categoryId || !price) return;

  const brand = await prisma.brand.findUnique({ where: { id: brandId } });
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!brand || !category) return;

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
  revalidatePath("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.product.delete({ where: { id } }).catch(() => {});
  revalidatePath("/admin/products");
}

export async function toggleOutfitPublic(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const outfit = await prisma.outfit.findUnique({ where: { id } });
  if (!outfit) return;
  await prisma.outfit.update({ where: { id }, data: { isPublic: !outfit.isPublic } });
  revalidatePath("/admin/outfits");
}

export async function deleteOutfit(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.outfit.delete({ where: { id } }).catch(() => {});
  revalidatePath("/admin/outfits");
}

export async function setUserRole(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get("id"));
  const role = String(formData.get("role"));
  if (id === session.user.id) return; // can't demote yourself by accident
  await prisma.user.update({ where: { id }, data: { role } }).catch(() => {});
  revalidatePath("/admin/users");
}
