ALTER TABLE "SiteSettings"
  ADD COLUMN IF NOT EXISTS "homepageMetrics" JSONB NOT NULL DEFAULT '[{"value":"5+","label":"Years in operation"},{"value":"200+","label":"Completed projects"},{"value":"50+","label":"Satisfied clients"},{"value":"15+","label":"Institute partnerships"}]';

ALTER TABLE "SiteSettings"
  ADD COLUMN IF NOT EXISTS "showHomepageMetrics" BOOLEAN NOT NULL DEFAULT true;
