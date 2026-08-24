export const CREATORS: {
  username: string;
  name: string;
  bio: string;
  styleSlugs: string[];
  brandSlugs: string[];
}[] = [
  { username: "elin.k", name: "Elin Karlsson", bio: "Scandinavian minimalism, one neutral at a time.", styleSlugs: ["scandinavian", "minimalist"], brandSlugs: ["cos", "acne-studios", "new-balance"] },
  { username: "marcus.b", name: "Marcus Bell", bio: "Streetwear head, budget-conscious, brand-agnostic.", styleSlugs: ["streetwear", "y2k"], brandSlugs: ["nike", "adidas", "balenciaga"] },
  { username: "sofia.rw", name: "Sofia Reyes-Wood", bio: "Quiet luxury on a very loud budget.", styleSlugs: ["quiet-luxury", "smart-casual"], brandSlugs: ["zara", "prada", "cos"] },
  { username: "noah.vintage", name: "Noah Fischer", bio: "Thrifted denim and archive pieces.", styleSlugs: ["vintage", "casual"], brandSlugs: ["levis", "carhartt"] },
  { username: "theo.oldmoney", name: "Theo Whitfield", bio: "Tennis club core, always.", styleSlugs: ["old-money", "preppy"], brandSlugs: ["ralph-lauren", "burberry", "tommy-hilfiger"] },
  { username: "aya.techwear", name: "Aya Tanaka", bio: "Function first. Black on black.", styleSlugs: ["techwear", "gorpcore"], brandSlugs: ["stone-island", "the-north-face", "nike"] },
  { username: "mila.formal", name: "Mila Dupont", bio: "Editorial stylist. Formal doesn't mean boring.", styleSlugs: ["formal", "quiet-luxury"], brandSlugs: ["dior", "saint-laurent", "gucci"] },
  { username: "lucas.casual", name: "Lucas Meyer", bio: "Everyday uniform, elevated.", styleSlugs: ["casual", "smart-casual"], brandSlugs: ["uniqlo", "levis", "new-balance"] },
];

export const OUTFITS: {
  name: string;
  creatorUsername: string;
  styleSlug: string;
  isPublic: boolean;
  itemPicks: { categorySlug: string; brandSlug?: string }[];
}[] = [
  {
    name: "Clean European Summer",
    creatorUsername: "elin.k",
    styleSlug: "minimalist",
    isPublic: true,
    itemPicks: [
      { categorySlug: "shirts", brandSlug: "cos" },
      { categorySlug: "jeans", brandSlug: "levis" },
      { categorySlug: "shoes", brandSlug: "new-balance" },
      { categorySlug: "eyewear", brandSlug: "prada" },
    ],
  },
  {
    name: "Streetwear Under €300",
    creatorUsername: "marcus.b",
    styleSlug: "streetwear",
    isPublic: true,
    itemPicks: [
      { categorySlug: "hoodies", brandSlug: "nike" },
      { categorySlug: "pants", brandSlug: "adidas" },
      { categorySlug: "shoes", brandSlug: "new-balance" },
      { categorySlug: "caps", brandSlug: "carhartt" },
    ],
  },
  {
    name: "Quiet Luxury, Zara Budget",
    creatorUsername: "sofia.rw",
    styleSlug: "quiet-luxury",
    isPublic: true,
    itemPicks: [
      { categorySlug: "shirts", brandSlug: "zara" },
      { categorySlug: "pants", brandSlug: "zara" },
      { categorySlug: "bags", brandSlug: "prada" },
      { categorySlug: "eyewear", brandSlug: "acne-studios" },
    ],
  },
  {
    name: "Prada-Inspired, No Prada",
    creatorUsername: "sofia.rw",
    styleSlug: "minimalist",
    isPublic: true,
    itemPicks: [
      { categorySlug: "jackets", brandSlug: "uniqlo" },
      { categorySlug: "pants", brandSlug: "cos" },
      { categorySlug: "shoes", brandSlug: "new-balance" },
      { categorySlug: "bags", brandSlug: "zara" },
    ],
  },
  {
    name: "Raw Denim Archive",
    creatorUsername: "noah.vintage",
    styleSlug: "vintage",
    isPublic: true,
    itemPicks: [
      { categorySlug: "jackets", brandSlug: "levis" },
      { categorySlug: "jeans", brandSlug: "levis" },
      { categorySlug: "shoes", brandSlug: "new-balance" },
      { categorySlug: "caps", brandSlug: "carhartt" },
    ],
  },
  {
    name: "Old Money Weekend",
    creatorUsername: "theo.oldmoney",
    styleSlug: "old-money",
    isPublic: true,
    itemPicks: [
      { categorySlug: "sweaters", brandSlug: "ralph-lauren" },
      { categorySlug: "pants", brandSlug: "ralph-lauren" },
      { categorySlug: "shoes", brandSlug: "new-balance" },
      { categorySlug: "accessories", brandSlug: "burberry" },
    ],
  },
  {
    name: "Techwear Commute",
    creatorUsername: "aya.techwear",
    styleSlug: "techwear",
    isPublic: true,
    itemPicks: [
      { categorySlug: "jackets", brandSlug: "stone-island" },
      { categorySlug: "pants", brandSlug: "stone-island" },
      { categorySlug: "shoes", brandSlug: "nike" },
      { categorySlug: "caps", brandSlug: "the-north-face" },
    ],
  },
  {
    name: "Winter Layers, €700",
    creatorUsername: "aya.techwear",
    styleSlug: "gorpcore",
    isPublic: true,
    itemPicks: [
      { categorySlug: "jackets", brandSlug: "moncler" },
      { categorySlug: "sweaters", brandSlug: "the-north-face" },
      { categorySlug: "pants", brandSlug: "carhartt" },
      { categorySlug: "shoes", brandSlug: "adidas" },
    ],
  },
  {
    name: "Editorial Formal",
    creatorUsername: "mila.formal",
    styleSlug: "formal",
    isPublic: true,
    itemPicks: [
      { categorySlug: "jackets", brandSlug: "dior" },
      { categorySlug: "shirts", brandSlug: "saint-laurent" },
      { categorySlug: "shoes", brandSlug: "gucci" },
      { categorySlug: "jewelry", brandSlug: "gucci" },
    ],
  },
  {
    name: "Everyday Uniform",
    creatorUsername: "lucas.casual",
    styleSlug: "casual",
    isPublic: true,
    itemPicks: [
      { categorySlug: "t-shirts", brandSlug: "uniqlo" },
      { categorySlug: "jeans", brandSlug: "levis" },
      { categorySlug: "shoes", brandSlug: "new-balance" },
      { categorySlug: "accessories", brandSlug: "carhartt" },
    ],
  },
];
