-- CreateEnum
CREATE TYPE "WorkerCountry" AS ENUM ('CO', 'US');

-- CreateEnum
CREATE TYPE "WorkerOnboardingStatus" AS ENUM ('PENDING_COUNTRY', 'PENDING_PROFILE', 'PENDING_DOCUMENTS', 'PENDING_OTP', 'APPROVED');

-- CreateEnum
CREATE TYPE "WorkerDocumentType" AS ENUM ('ID_FRONT', 'ID_BACK', 'LIABILITY_DOCUMENT', 'ARL_OR_SOCIAL_SECURITY');

-- CreateEnum
CREATE TYPE "WorkerDocumentStatus" AS ENUM ('UPLOADED', 'VERIFIED', 'REJECTED');

-- AlterEnum
ALTER TYPE "OtpPurpose" ADD VALUE 'CUSTOMER_SIGNUP';

-- CreateTable
CREATE TABLE "WorkerProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "country" "WorkerCountry",
    "idNumber" TEXT,
    "addressText" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "description" TEXT,
    "isCompany" BOOLEAN,
    "onboardingStatus" "WorkerOnboardingStatus" NOT NULL DEFAULT 'PENDING_COUNTRY',
    "submittedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkerProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerDocument" (
    "id" TEXT NOT NULL,
    "workerProfileId" TEXT NOT NULL,
    "type" "WorkerDocumentType" NOT NULL,
    "status" "WorkerDocumentStatus" NOT NULL DEFAULT 'UPLOADED',
    "s3Key" TEXT NOT NULL,
    "s3Bucket" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkerDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerBankAccount" (
    "id" TEXT NOT NULL,
    "workerProfileId" TEXT NOT NULL,
    "accountHolderName" TEXT NOT NULL,
    "accountHolderDocumentEncrypted" TEXT NOT NULL,
    "accountNumberEncrypted" TEXT NOT NULL,
    "routingNumberEncrypted" TEXT NOT NULL,
    "accountNumberLast4" TEXT NOT NULL,
    "routingNumberLast4" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkerBankAccount_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WorkerProfile_userId_key" ON "WorkerProfile"("userId");

-- CreateIndex
CREATE INDEX "WorkerDocument_workerProfileId_idx" ON "WorkerDocument"("workerProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "WorkerDocument_workerProfileId_type_key" ON "WorkerDocument"("workerProfileId", "type");

-- CreateIndex
CREATE INDEX "WorkerBankAccount_workerProfileId_idx" ON "WorkerBankAccount"("workerProfileId");

-- AddForeignKey
ALTER TABLE "WorkerProfile" ADD CONSTRAINT "WorkerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerDocument" ADD CONSTRAINT "WorkerDocument_workerProfileId_fkey" FOREIGN KEY ("workerProfileId") REFERENCES "WorkerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerBankAccount" ADD CONSTRAINT "WorkerBankAccount_workerProfileId_fkey" FOREIGN KEY ("workerProfileId") REFERENCES "WorkerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
