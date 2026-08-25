-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_OutfitItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "outfitId" TEXT NOT NULL,
    "productId" TEXT,
    "wardrobeItemId" TEXT,
    "zone" TEXT NOT NULL,
    CONSTRAINT "OutfitItem_outfitId_fkey" FOREIGN KEY ("outfitId") REFERENCES "Outfit" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "OutfitItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "OutfitItem_wardrobeItemId_fkey" FOREIGN KEY ("wardrobeItemId") REFERENCES "WardrobeItem" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_OutfitItem" ("id", "outfitId", "productId", "zone") SELECT "id", "outfitId", "productId", "zone" FROM "OutfitItem";
DROP TABLE "OutfitItem";
ALTER TABLE "new_OutfitItem" RENAME TO "OutfitItem";
CREATE UNIQUE INDEX "OutfitItem_outfitId_zone_key" ON "OutfitItem"("outfitId", "zone");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
