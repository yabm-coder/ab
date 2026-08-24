// Deterministic, self-contained SVG "editorial plate" placeholders.
// Avoids hotlinking external stock photos that can rot/break; swapped for
// real Awin product photography once the live feed is wired up.

const COLOR_SWATCH: Record<string, string> = {
  Black: "#1c1a17",
  White: "#f4f1ea",
  Ivory: "#efe8d8",
  Cream: "#e9dcc3",
  Beige: "#d9c9ac",
  Camel: "#b98a53",
  Tan: "#c19a6b",
  Brown: "#5a4632",
  Grey: "#8b8781",
  "Light Grey": "#c7c2b8",
  Charcoal: "#3b3934",
  Navy: "#1f2a44",
  Blue: "#3a5a8c",
  "Light Blue": "#9db8d8",
  Denim: "#4a6285",
  Green: "#4a5d3a",
  Olive: "#6b6a44",
  Khaki: "#8a8360",
  Red: "#8a3324",
  Burgundy: "#5e2530",
  Pink: "#d9a8a0",
  Orange: "#c1653a",
  Yellow: "#d1a83f",
  Gold: "#a8843f",
  Silver: "#aeaeae",
  Purple: "#5d4a6b",
  Multi: "#8a3324",
};

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

const PAPER_TONES = ["#faf8f5", "#f5f1ea", "#f2ede3", "#f7f4ee"];

export function productPlaceholder({
  brand,
  productName,
  category,
  color,
}: {
  brand: string;
  productName: string;
  category: string;
  color: string;
}) {
  const swatch = COLOR_SWATCH[color] ?? "#8a3324";
  const paper = PAPER_TONES[hash(brand + category) % PAPER_TONES.length];
  const initials = brand
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
    <rect width="600" height="800" fill="${paper}"/>
    <rect x="24" y="24" width="552" height="752" fill="none" stroke="#14120f" stroke-opacity="0.14" stroke-width="1"/>
    <rect x="0" y="0" width="600" height="10" fill="${swatch}"/>
    <text x="300" y="330" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="64" letter-spacing="6" fill="#14120f" fill-opacity="0.9">${initials}</text>
    <text x="300" y="420" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" letter-spacing="3" fill="#514c45">${escapeXml(brand.toUpperCase())}</text>
    <line x1="250" y1="446" x2="350" y2="446" stroke="${swatch}" stroke-width="2"/>
    <text x="300" y="480" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" letter-spacing="1.5" fill="#8c847a">${escapeXml(category.toUpperCase())}</text>
    <text x="300" y="740" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13" fill="#8c847a">${escapeXml(truncate(productName, 42))}</text>
    <circle cx="300" cy="600" r="34" fill="${swatch}"/>
  </svg>`;

  const base64 = Buffer.from(svg).toString("base64");
  return `data:image/svg+xml;base64,${base64}`;
}

const AVATAR_TONES = ["#8a3324", "#3f6b4a", "#1f2a44", "#a8843f", "#5d4a6b", "#4a5d3a"];

export function avatarPlaceholder(name: string) {
  const initials = name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const tone = AVATAR_TONES[hash(name) % AVATAR_TONES.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="${tone}"/>
    <text x="100" y="118" text-anchor="middle" font-family="Georgia, serif" font-size="72" fill="#faf8f5">${escapeXml(initials)}</text>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}
