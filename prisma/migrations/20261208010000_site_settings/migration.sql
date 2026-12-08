CREATE TABLE "SiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "phone" TEXT NOT NULL,
    "whatsappUrl" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "operationHours" TEXT NOT NULL,
    "socialLinks" JSONB NOT NULL,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SiteSettings_updatedAt_idx" ON "SiteSettings"("updatedAt");

ALTER TABLE "SiteSettings"
  ADD COLUMN "homepageMetrics" JSONB NOT NULL DEFAULT '[{"value":"5+","label":"Years in operation"},{"value":"200+","label":"Completed projects"},{"value":"50+","label":"Satisfied clients"},{"value":"15+","label":"Institute partnerships"}]',
  ADD COLUMN "showHomepageMetrics" BOOLEAN NOT NULL DEFAULT true;
