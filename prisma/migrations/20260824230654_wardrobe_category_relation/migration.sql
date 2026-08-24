-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_WardrobeItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "productId" TEXT,
    "brand" TEXT NOT NULL,
    "categoryId" TEXT,
    "color" TEXT NOT NULL,
    "size" TEXT,
    "price" REAL,
    "imageUrl" TEXT,
    "purchaseDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WardrobeItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WardrobeItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "WardrobeItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_WardrobeItem" ("brand", "categoryId", "color", "createdAt", "id", "imageUrl", "price", "productId", "purchaseDate", "size", "userId") SELECT "brand", "categoryId", "color", "createdAt", "id", "imageUrl", "price", "productId", "purchaseDate", "size", "userId" FROM "WardrobeItem";
DROP TABLE "WardrobeItem";
ALTER TABLE "new_WardrobeItem" RENAME TO "WardrobeItem";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
