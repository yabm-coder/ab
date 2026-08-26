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
    "phone" TEXT,
    "email" TEXT,
    "iban" TEXT,
    "vatRate" REAL NOT NULL DEFAULT 21,
    "plan" TEXT NOT NULL DEFAULT 'STARTER',
    "followUpSchedule" TEXT NOT NULL DEFAULT '[2,5,10]',
    "quoteValidityDays" INTEGER NOT NULL DEFAULT 30,
    "termsText" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Company" ("address", "city", "createdAt", "email", "followUpSchedule", "iban", "id", "kvkNumber", "name", "phone", "plan", "postalCode", "trade", "updatedAt", "vatRate") SELECT "address", "city", "createdAt", "email", "followUpSchedule", "iban", "id", "kvkNumber", "name", "phone", "plan", "postalCode", "trade", "updatedAt", "vatRate" FROM "Company";
DROP TABLE "Company";
ALTER TABLE "new_Company" RENAME TO "Company";
CREATE TABLE "new_Quote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "quoteNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CONCEPT',
    "introText" TEXT,
    "notes" TEXT,
    "vatRate" REAL NOT NULL DEFAULT 21,
    "generatedByAi" BOOLEAN NOT NULL DEFAULT false,
    "approvedAt" DATETIME,
    "sentAt" DATETIME,
    "respondedAt" DATETIME,
    "emailAttempts" INTEGER NOT NULL DEFAULT 0,
    "emailError" TEXT,
    "lastEmailAttemptAt" DATETIME,
    "companyId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "inquiryId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Quote_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Quote_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Quote_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Quote" ("approvedAt", "companyId", "createdAt", "customerId", "generatedByAi", "id", "inquiryId", "introText", "notes", "quoteNumber", "respondedAt", "sentAt", "status", "title", "updatedAt", "vatRate") SELECT "approvedAt", "companyId", "createdAt", "customerId", "generatedByAi", "id", "inquiryId", "introText", "notes", "quoteNumber", "respondedAt", "sentAt", "status", "title", "updatedAt", "vatRate" FROM "Quote";
DROP TABLE "Quote";
ALTER TABLE "new_Quote" RENAME TO "Quote";
CREATE UNIQUE INDEX "Quote_quoteNumber_key" ON "Quote"("quoteNumber");
CREATE INDEX "Quote_companyId_status_idx" ON "Quote"("companyId", "status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
