-- AlterTable
ALTER TABLE "User"
ADD COLUMN "profileImageKey" TEXT,
ADD COLUMN "profileImageBucket" TEXT,
ADD COLUMN "profileImageMimeType" TEXT,
ADD COLUMN "profileImageUploadedAt" TIMESTAMP(3);
