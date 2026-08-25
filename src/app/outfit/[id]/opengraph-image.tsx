import { ImageResponse } from "next/og";
import { getOutfitById } from "@/lib/outfits";
import { formatPrice } from "@/lib/utils";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OutfitOgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const outfit = await getOutfitById(id);

  const name = outfit?.name ?? "StyleMatch outfit";
  const brands = outfit
    ? [...new Set(outfit.items.map((i) => i.product?.brand.name ?? i.wardrobeItem?.brand ?? "Yours"))]
    : [];
  const price = outfit ? formatPrice(outfit.totalPrice) : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#faf8f5",
          color: "#14120f",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, color: "#8c847a" }}>
          STYLEMATCH
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", fontSize: 58, lineHeight: 1.1, maxWidth: 900 }}>{name}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
            {brands.map((b) => (
              <div
                key={b}
                style={{
                  display: "flex",
                  padding: "8px 20px",
                  border: "1px solid #14120f33",
                  fontSize: 22,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                }}
              >
                {b}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 34, color: "#8a3324" }}>{price}</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
