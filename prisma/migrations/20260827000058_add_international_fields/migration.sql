-- AlterTable
ALTER TABLE "Customer" ADD COLUMN "country" TEXT;
ALTER TABLE "Customer" ADD COLUMN "state" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Company" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "trade" TEXT,
    "kvkNumber" TEXT,
    "address" TEXT,
    "postalCode" TEXT,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT NOT NULL DEFAULT 'NL',
    "phone" TEXT,
    "email" TEXT,
    "iban" TEXT,
    "vatRate" REAL NOT NULL DEFAULT 21,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "locale" TEXT NOT NULL DEFAULT 'nl-NL',
    "plan" TEXT NOT NULL DEFAULT 'STARTER',
    "followUpSchedule" TEXT NOT NULL DEFAULT '[2,5,10]',
    "quoteValidityDays" INTEGER NOT NULL DEFAULT 30,
    "termsText" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Company" ("address", "city", "createdAt", "email", "followUpSchedule", "iban", "id", "kvkNumber", "name", "phone", "plan", "postalCode", "quoteValidityDays", "termsText", "trade", "updatedAt", "vatRate") SELECT "address", "city", "createdAt", "email", "followUpSchedule", "iban", "id", "kvkNumber", "name", "phone", "plan", "postalCode", "quoteValidityDays", "termsText", "trade", "updatedAt", "vatRate" FROM "Company";
DROP TABLE "Company";
ALTER TABLE "new_Company" RENAME TO "Company";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
