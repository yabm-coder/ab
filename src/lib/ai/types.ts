export type StyleRequest = {
  occasion: string | null;
  styles: string[]; // style slugs, cross-referenced against real Style rows
  budget: number | null;
  currency: string;
  season: string | null;
  preferredBrands: string[]; // brand slugs
  excludedBrands: string[]; // brand slugs
  colors: string[];
  useWardrobe: boolean;
  gender: "men" | "women" | "unisex" | null;
};

/** A candidate offered to the AI — always a real, existing DB row. */
export type Candidate = {
  candidateId: string; // "catalog:<productId>" | "wardrobe:<wardrobeItemId>"
  source: "catalog" | "wardrobe";
  refId: string;
  zone: string;
  brand: string;
  name: string;
  price: number;
  color: string;
  styleTags: string[];
};

/** The client-facing shape returned by POST /api/ai/generate-outfit. */
export type GeneratedOutfitDTO = {
  title: string;
  description: string;
  styleTags: string[];
  items: import("@/lib/types").BuilderItem[];
  totalPrice: number;
  currency: string;
  budget: number | null;
  compatibility: number;
};
