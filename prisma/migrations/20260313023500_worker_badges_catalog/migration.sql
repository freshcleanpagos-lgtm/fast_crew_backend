CREATE TYPE "WorkerBadgeCategory" AS ENUM (
  'ROLE',
  'ONBOARDING',
  'VERIFICATION',
  'PERFORMANCE',
  'RATING',
  'RESPONSIVENESS',
  'EXPERIENCE',
  'REPUTATION',
  'CUSTOM'
);

CREATE TYPE "WorkerBadgeRoleScope" AS ENUM (
  'ANY',
  'TRANSPORTISTA',
  'PROFESIONAL',
  'TECNICO',
  'EMPIRICO'
);

CREATE TYPE "WorkerBadgeStatus" AS ENUM (
  'PENDING',
  'EARNED',
  'REVOKED'
);

CREATE TABLE "BadgeCatalog" (
  "id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "description" TEXT,
  "category" "WorkerBadgeCategory" NOT NULL,
  "roleScope" "WorkerBadgeRoleScope" NOT NULL DEFAULT 'ANY',
  "icon" TEXT,
  "color" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "requirements" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "BadgeCatalog_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WorkerBadge" (
  "id" TEXT NOT NULL,
  "workerProfileId" TEXT NOT NULL,
  "badgeId" TEXT NOT NULL,
  "status" "WorkerBadgeStatus" NOT NULL DEFAULT 'EARNED',
  "earnedAt" TIMESTAMP(3),
  "revokedAt" TIMESTAMP(3),
  "source" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "WorkerBadge_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "BadgeCatalog_code_key" ON "BadgeCatalog"("code");
CREATE INDEX "BadgeCatalog_category_roleScope_isActive_idx" ON "BadgeCatalog"("category", "roleScope", "isActive");
CREATE INDEX "BadgeCatalog_isActive_sortOrder_idx" ON "BadgeCatalog"("isActive", "sortOrder");

CREATE UNIQUE INDEX "WorkerBadge_workerProfileId_badgeId_key" ON "WorkerBadge"("workerProfileId", "badgeId");
CREATE INDEX "WorkerBadge_workerProfileId_status_earnedAt_idx" ON "WorkerBadge"("workerProfileId", "status", "earnedAt");
CREATE INDEX "WorkerBadge_badgeId_status_idx" ON "WorkerBadge"("badgeId", "status");

ALTER TABLE "WorkerBadge"
ADD CONSTRAINT "WorkerBadge_workerProfileId_fkey"
FOREIGN KEY ("workerProfileId") REFERENCES "WorkerProfile"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "WorkerBadge"
ADD CONSTRAINT "WorkerBadge_badgeId_fkey"
FOREIGN KEY ("badgeId") REFERENCES "BadgeCatalog"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
