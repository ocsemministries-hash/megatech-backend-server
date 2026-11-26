-- Make product categories first-class, data-driven catalog records.

CREATE TABLE "ProductCategory" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ProductCategory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProductCategory_slug_key" ON "ProductCategory"("slug");
CREATE UNIQUE INDEX "ProductCategory_name_key" ON "ProductCategory"("name");
CREATE INDEX "ProductCategory_published_sortOrder_idx" ON "ProductCategory"("published", "sortOrder");

ALTER TABLE "Product" ADD COLUMN "categoryId" TEXT;

INSERT INTO "ProductCategory" ("id", "slug", "name", "sortOrder", "updatedAt")
SELECT
  md5('product-category:' || trim("category")),
  lower(regexp_replace(regexp_replace(trim("category"), '[^a-zA-Z0-9]+', '-', 'g'), '(^-|-$)', '', 'g')),
  trim("category"),
  row_number() OVER (ORDER BY trim("category")) - 1,
  CURRENT_TIMESTAMP
FROM "Product"
WHERE trim("category") <> ''
GROUP BY trim("category");

UPDATE "Product" p
SET "categoryId" = c."id"
FROM "ProductCategory" c
WHERE c."name" = trim(p."category");

-- The original domain migration creates no product rows, but this guard keeps
-- the migration safe if a deployment has already imported catalog data.
INSERT INTO "ProductCategory" ("id", "slug", "name", "sortOrder", "updatedAt")
SELECT md5('product-category:Engineering Equipment'), 'engineering-equipment', 'Engineering Equipment', 0, CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM "Product" WHERE "categoryId" IS NULL);

UPDATE "Product"
SET "categoryId" = md5('product-category:Engineering Equipment')
WHERE "categoryId" IS NULL;

ALTER TABLE "Product" ALTER COLUMN "categoryId" SET NOT NULL;
ALTER TABLE "Product" DROP COLUMN "category";
CREATE INDEX "Product_categoryId_status_idx" ON "Product"("categoryId", "status");
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ProductCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
