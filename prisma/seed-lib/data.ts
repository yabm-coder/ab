export type Tier = "luxury" | "premium" | "sport" | "budget";

export const CATEGORIES: { slug: string; name: string; zone: string }[] = [
  { slug: "t-shirts", name: "T-Shirts", zone: "top" },
  { slug: "shirts", name: "Shirts", zone: "top" },
  { slug: "hoodies", name: "Hoodies", zone: "top" },
  { slug: "sweaters", name: "Sweaters", zone: "top" },
  { slug: "jackets", name: "Jackets", zone: "outerwear" },
  { slug: "pants", name: "Pants", zone: "bottom" },
  { slug: "jeans", name: "Jeans", zone: "bottom" },
  { slug: "shorts", name: "Shorts", zone: "bottom" },
  { slug: "dresses", name: "Dresses", zone: "dress" },
  { slug: "skirts", name: "Skirts", zone: "bottom" },
  { slug: "shoes", name: "Shoes", zone: "shoes" },
  { slug: "bags", name: "Bags", zone: "bag" },
  { slug: "watches", name: "Watches", zone: "watch" },
  { slug: "jewelry", name: "Jewelry", zone: "jewelry" },
  { slug: "eyewear", name: "Eyewear", zone: "eyewear" },
  { slug: "caps", name: "Caps", zone: "headwear" },
  { slug: "accessories", name: "Accessories", zone: "accessory" },
];

export const STYLES: { slug: string; name: string }[] = [
  { slug: "streetwear", name: "Streetwear" },
  { slug: "old-money", name: "Old Money" },
  { slug: "quiet-luxury", name: "Quiet Luxury" },
  { slug: "minimalist", name: "Minimalist" },
  { slug: "y2k", name: "Y2K" },
  { slug: "vintage", name: "Vintage" },
  { slug: "gorpcore", name: "Gorpcore" },
  { slug: "techwear", name: "Techwear" },
  { slug: "smart-casual", name: "Smart Casual" },
  { slug: "scandinavian", name: "Scandinavian" },
  { slug: "preppy", name: "Preppy" },
  { slug: "casual", name: "Casual" },
  { slug: "formal", name: "Formal" },
];

export const BRANDS: {
  slug: string;
  name: string;
  tier: Tier;
  categories: string[]; // category slugs this brand typically sells
  styles: string[]; // style slugs associated with this brand
}[] = [
  { slug: "prada", name: "Prada", tier: "luxury", categories: ["jackets", "shoes", "bags", "eyewear", "shirts", "accessories"], styles: ["quiet-luxury", "formal", "minimalist"] },
  { slug: "gucci", name: "Gucci", tier: "luxury", categories: ["shirts", "shoes", "bags", "jewelry", "sweaters", "eyewear"], styles: ["y2k", "quiet-luxury", "formal"] },
  { slug: "louis-vuitton", name: "Louis Vuitton", tier: "luxury", categories: ["bags", "shoes", "jackets", "accessories", "eyewear"], styles: ["quiet-luxury", "formal", "old-money"] },
  { slug: "dior", name: "Dior", tier: "luxury", categories: ["jackets", "shirts", "shoes", "bags", "eyewear"], styles: ["formal", "quiet-luxury"] },
  { slug: "saint-laurent", name: "Saint Laurent", tier: "luxury", categories: ["jackets", "shirts", "shoes", "bags", "jeans"], styles: ["formal", "vintage", "quiet-luxury"] },
  { slug: "balenciaga", name: "Balenciaga", tier: "luxury", categories: ["hoodies", "shoes", "bags", "jackets", "accessories"], styles: ["streetwear", "y2k", "techwear"] },
  { slug: "burberry", name: "Burberry", tier: "luxury", categories: ["jackets", "shirts", "accessories", "bags"], styles: ["old-money", "preppy", "formal"] },
  { slug: "moncler", name: "Moncler", tier: "luxury", categories: ["jackets", "sweaters", "caps", "accessories"], styles: ["gorpcore", "streetwear", "quiet-luxury"] },
  { slug: "stone-island", name: "Stone Island", tier: "premium", categories: ["jackets", "sweaters", "hoodies", "pants", "caps"], styles: ["streetwear", "techwear", "gorpcore"] },
  { slug: "acne-studios", name: "Acne Studios", tier: "premium", categories: ["sweaters", "jeans", "shirts", "jackets", "eyewear"], styles: ["minimalist", "scandinavian", "quiet-luxury"] },
  { slug: "ralph-lauren", name: "Ralph Lauren", tier: "premium", categories: ["shirts", "sweaters", "jackets", "pants", "caps"], styles: ["old-money", "preppy", "smart-casual"] },
  { slug: "tommy-hilfiger", name: "Tommy Hilfiger", tier: "premium", categories: ["shirts", "sweaters", "jeans", "jackets", "caps"], styles: ["preppy", "smart-casual", "casual"] },
  { slug: "levis", name: "Levi's", tier: "budget", categories: ["jeans", "jackets", "shirts", "t-shirts", "shorts"], styles: ["vintage", "casual", "streetwear"] },
  { slug: "nike", name: "Nike", tier: "sport", categories: ["shoes", "hoodies", "t-shirts", "shorts", "caps", "accessories"], styles: ["streetwear", "casual", "techwear"] },
  { slug: "adidas", name: "Adidas", tier: "sport", categories: ["shoes", "hoodies", "t-shirts", "pants", "jackets"], styles: ["streetwear", "y2k", "casual"] },
  { slug: "new-balance", name: "New Balance", tier: "sport", categories: ["shoes", "t-shirts", "caps", "accessories"], styles: ["casual", "streetwear", "scandinavian"] },
  { slug: "zara", name: "Zara", tier: "budget", categories: ["shirts", "t-shirts", "dresses", "pants", "jackets", "skirts"], styles: ["minimalist", "smart-casual", "casual"] },
  { slug: "hm", name: "H&M", tier: "budget", categories: ["t-shirts", "hoodies", "dresses", "jeans", "sweaters"], styles: ["casual", "y2k", "streetwear"] },
  { slug: "uniqlo", name: "Uniqlo", tier: "budget", categories: ["t-shirts", "sweaters", "pants", "jackets"], styles: ["minimalist", "casual", "scandinavian"] },
  { slug: "cos", name: "COS", tier: "premium", categories: ["shirts", "sweaters", "dresses", "pants", "bags"], styles: ["minimalist", "scandinavian", "quiet-luxury"] },
  { slug: "carhartt", name: "Carhartt", tier: "premium", categories: ["jackets", "pants", "hoodies", "caps", "t-shirts"], styles: ["streetwear", "vintage", "gorpcore"] },
  { slug: "the-north-face", name: "The North Face", tier: "premium", categories: ["jackets", "hoodies", "pants", "caps", "accessories"], styles: ["gorpcore", "techwear", "streetwear"] },
  { slug: "mango", name: "Mango", tier: "budget", categories: ["dresses", "shirts", "jeans", "skirts", "jackets"], styles: ["smart-casual", "minimalist", "casual"] },
];

export const PRICE_RANGES: Record<Tier, [number, number]> = {
  luxury: [650, 4200],
  premium: [140, 950],
  sport: [55, 260],
  budget: [15, 90],
};

export const COLORS = [
  "Black",
  "White",
  "Ivory",
  "Cream",
  "Beige",
  "Camel",
  "Tan",
  "Brown",
  "Grey",
  "Light Grey",
  "Charcoal",
  "Navy",
  "Blue",
  "Light Blue",
  "Denim",
  "Green",
  "Olive",
  "Khaki",
  "Red",
  "Burgundy",
  "Pink",
  "Orange",
  "Yellow",
  "Gold",
  "Silver",
];

export const PRODUCT_NOUNS: Record<string, string[]> = {
  "t-shirts": ["Logo Tee", "Crewneck Tee", "Ribbed Tee", "Boxy Tee", "Pocket Tee"],
  shirts: ["Oxford Shirt", "Poplin Shirt", "Flannel Shirt", "Linen Shirt", "Silk Shirt"],
  hoodies: ["Pullover Hoodie", "Zip Hoodie", "Oversized Hoodie", "Fleece Hoodie"],
  sweaters: ["Wool Sweater", "Cashmere Sweater", "Cable Knit", "Crewneck Knit"],
  jackets: ["Wool Coat", "Bomber Jacket", "Trench Coat", "Puffer Jacket", "Denim Jacket", "Leather Jacket"],
  pants: ["Tailored Trousers", "Cargo Pants", "Pleated Trousers", "Track Pants"],
  jeans: ["Straight Jeans", "Slim Jeans", "Wide Leg Jeans", "501 Jeans", "Baggy Jeans"],
  shorts: ["Chino Shorts", "Cargo Shorts", "Track Shorts"],
  dresses: ["Midi Dress", "Slip Dress", "Wrap Dress", "Shirt Dress"],
  skirts: ["Pleated Skirt", "Midi Skirt", "Denim Skirt"],
  shoes: ["Leather Sneakers", "990 Sneaker", "Suede Loafers", "Chelsea Boots", "Running Shoes", "Canvas Sneakers"],
  bags: ["Tote Bag", "Crossbody Bag", "Leather Backpack", "Shoulder Bag", "Mini Bag"],
  watches: ["Steel Watch", "Leather Strap Watch", "Chronograph"],
  jewelry: ["Chain Necklace", "Signet Ring", "Pearl Earrings", "Cuff Bracelet"],
  eyewear: ["Aviator Sunglasses", "Square Sunglasses", "Round Sunglasses"],
  caps: ["Baseball Cap", "Beanie", "Bucket Hat"],
  accessories: ["Leather Belt", "Silk Scarf", "Wool Scarf", "Card Holder", "Gloves"],
};

export function pick<T>(arr: T[], seedNum: number) {
  return arr[seedNum % arr.length];
}
