export type BuilderItem = {
  id: string;
  source: "catalog" | "wardrobe";
  name: string;
  brand: string;
  price: number;
  currency: string;
  color: string;
  image: string | null;
  zone: string;
  styleTags: string[];
};

export type ProductDTO = {
  id: string;
  name: string;
  brand: string;
  brandSlug: string;
  brandTier: string;
  category: string;
  categorySlug: string;
  zone: string;
  price: number;
  currency: string;
  color: string;
  image: string;
  description: string;
  gender: string;
  isNew: boolean;
  isTrending: boolean;
  isReal: boolean; // true once sourced from a live feed (e.g. Awin) instead of demo data
  productUrl: string | null;
  availability: string;
  store: string;
  styleTags: string[];
};
