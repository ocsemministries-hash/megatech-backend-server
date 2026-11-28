CREATE TYPE "MagazineStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

CREATE TABLE "Magazine" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "edition" TEXT,
  "description" TEXT,
  "coverImageUrl" TEXT,
  "sourceFilename" TEXT,
  "sourcePayload" JSONB NOT NULL,
  "status" "MagazineStatus" NOT NULL DEFAULT 'DRAFT',
  "currentVersion" INTEGER NOT NULL DEFAULT 1,
  "createdById" TEXT,
  "updatedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Magazine_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Magazine_slug_key" ON "Magazine"("slug");
CREATE INDEX "Magazine_status_updatedAt_idx" ON "Magazine"("status", "updatedAt");

CREATE TABLE "MagazineVersion" (
  "id" TEXT NOT NULL,
  "magazineId" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "payload" JSONB NOT NULL,
  "createdById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MagazineVersion_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MagazineVersion_magazineId_version_key" ON "MagazineVersion"("magazineId", "version");
CREATE INDEX "MagazineVersion_magazineId_createdAt_idx" ON "MagazineVersion"("magazineId", "createdAt");
ALTER TABLE "MagazineVersion" ADD CONSTRAINT "MagazineVersion_magazineId_fkey" FOREIGN KEY ("magazineId") REFERENCES "Magazine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "MagazineCatalogue" (
  "id" TEXT NOT NULL,
  "magazineId" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "sourceData" JSONB NOT NULL,
  CONSTRAINT "MagazineCatalogue_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MagazineCatalogue_magazineId_slug_key" ON "MagazineCatalogue"("magazineId", "slug");
CREATE INDEX "MagazineCatalogue_magazineId_sortOrder_idx" ON "MagazineCatalogue"("magazineId", "sortOrder");
ALTER TABLE "MagazineCatalogue" ADD CONSTRAINT "MagazineCatalogue_magazineId_fkey" FOREIGN KEY ("magazineId") REFERENCES "Magazine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "MagazineSection" (
  "id" TEXT NOT NULL,
  "catalogueId" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "pageStart" INTEGER,
  "pageEnd" INTEGER,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "sourceData" JSONB NOT NULL,
  CONSTRAINT "MagazineSection_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MagazineSection_catalogueId_slug_key" ON "MagazineSection"("catalogueId", "slug");
CREATE INDEX "MagazineSection_catalogueId_sortOrder_idx" ON "MagazineSection"("catalogueId", "sortOrder");
ALTER TABLE "MagazineSection" ADD CONSTRAINT "MagazineSection_catalogueId_fkey" FOREIGN KEY ("catalogueId") REFERENCES "MagazineCatalogue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "MagazineProductEntry" (
  "id" TEXT NOT NULL,
  "catalogueId" TEXT NOT NULL,
  "sectionId" TEXT,
  "code" TEXT,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "sourceData" JSONB NOT NULL,
  CONSTRAINT "MagazineProductEntry_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "MagazineProductEntry_catalogueId_sortOrder_idx" ON "MagazineProductEntry"("catalogueId", "sortOrder");
CREATE INDEX "MagazineProductEntry_code_idx" ON "MagazineProductEntry"("code");
ALTER TABLE "MagazineProductEntry" ADD CONSTRAINT "MagazineProductEntry_catalogueId_fkey" FOREIGN KEY ("catalogueId") REFERENCES "MagazineCatalogue"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MagazineProductEntry" ADD CONSTRAINT "MagazineProductEntry_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "MagazineSection"("id") ON DELETE SET NULL ON UPDATE CASCADE;
