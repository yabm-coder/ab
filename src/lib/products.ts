import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ProductDTO, BuilderItem } from "@/lib/types";

export function productToBuilderItem(p: ProductDTO): BuilderItem {
  return {
    id: p.id,
    source: "catalog",
    name: p.name,
    brand: p.brand,
    price: p.price,
    currency: p.currency,
    color: p.color,
    image: p.image,
    zone: p.zone,
    styleTags: p.styleTags,
  };
}

const productInclude = {
  brand: true,
  category: true,
  styles: { include: { style: true } },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export function toProductDTO(p: ProductWithRelations): ProductDTO {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand.name,
    brandSlug: p.brand.slug,
    brandTier: p.brand.tier,
    category: p.category.name,
    categorySlug: p.category.slug,
    zone: p.category.zone,
    price: p.price,
    currency: p.currency,
    color: p.color,
    image: p.imageUrl,
    description: p.description,
    gender: p.gender,
    isNew: p.isNew,
    isTrending: p.isTrending,
    isReal: p.source !== "demo",
    productUrl: p.productUrl,
    availability: p.availability,
    store: p.source === "demo" ? p.brand.name : p.brand.name,
    styleTags: p.styles.map((s) => s.style.slug),
  };
}

export type ProductFilters = {
  brandSlugs?: string[];
  categorySlugs?: string[];
  zones?: string[];
  styleSlugs?: string[];
  colors?: string[];
  gender?: string;
  minPrice?: number;
  maxPrice?: number;
  trending?: boolean;
  isNew?: boolean;
  tier?: string; // "designer" -> luxury, "budget" -> budget
  query?: string;
  limit?: number;
};

export async function getProducts(filters: ProductFilters = {}): Promise<ProductDTO[]> {
  const where: Prisma.ProductWhereInput = {};

  if (filters.brandSlugs?.length) {
    where.brand = { slug: { in: filters.brandSlugs } };
  }
  if (filters.tier) {
    where.brand = { ...(where.brand as object), tier: filters.tier };
  }
  if (filters.categorySlugs?.length) {
    where.category = { slug: { in: filters.categorySlugs } };
  }
  if (filters.zones?.length) {
    where.category = { ...(where.category as object), zone: { in: filters.zones } };
  }
  if (filters.styleSlugs?.length) {
    where.styles = { some: { style: { slug: { in: filters.styleSlugs } } } };
  }
  if (filters.colors?.length) {
    where.color = { in: filters.colors };
  }
  if (filters.gender && filters.gender !== "all") {
    where.gender = { in: [filters.gender, "unisex"] };
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = {};
    if (filters.minPrice !== undefined) where.price.gte = filters.minPrice;
    if (filters.maxPrice !== undefined) where.price.lte = filters.maxPrice;
  }
  if (filters.trending) where.isTrending = true;
  if (filters.isNew) where.isNew = true;
  if (filters.query) {
    const q = filters.query;
    where.OR = [
      { name: { contains: q } },
      { color: { contains: q } },
      { brand: { name: { contains: q } } },
      { category: { name: { contains: q } } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    include: productInclude,
    take: filters.limit ?? 200,
    orderBy: { createdAt: "desc" },
  });

  return products.map(toProductDTO);
}

export async function getProductById(id: string): Promise<ProductDTO | null> {
  const product = await prisma.product.findUnique({
    where: { id },
    include: productInclude,
  });
  return product ? toProductDTO(product) : null;
}

export async function getRelatedProducts(product: ProductDTO, take = 4): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: {
      id: { not: product.id },
      category: { zone: { not: product.zone } },
      styles: { some: { style: { slug: { in: product.styleTags } } } },
    },
    include: productInclude,
    take,
  });
  if (products.length < take) {
    const fallback = await prisma.product.findMany({
      where: { id: { not: product.id }, category: { zone: { not: product.zone } } },
      include: productInclude,
      take: take - products.length,
      orderBy: { isTrending: "desc" },
    });
    return [...products, ...fallback].map(toProductDTO);
  }
  return products.map(toProductDTO);
}

export async function getBrands() {
  return prisma.brand.findMany({ orderBy: { name: "asc" } });
}

export async function getCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function getStyles() {
  return prisma.style.findMany({ orderBy: { name: "asc" } });
}

export async function getStyleSamples(take = 8) {
  const styles = await prisma.style.findMany({ take });
  const results = [];
  for (const style of styles) {
    const product = await prisma.product.findFirst({
      where: { styles: { some: { styleId: style.id } } },
      include: productInclude,
      orderBy: { isTrending: "desc" },
    });
    results.push({ style, image: product?.imageUrl ?? null });
  }
  return results;
}

export async function getBrandSamples(take = 12) {
  const brands = await prisma.brand.findMany({ take, orderBy: { name: "asc" } });
  const results = [];
  for (const brand of brands) {
    const products = await prisma.product.findMany({
      where: { brandId: brand.id },
      take: 3,
      select: { color: true },
    });
    results.push({ brand, swatches: products.map((p) => p.color) });
  }
  return results;
}
