/*
  Warnings:

  - You are about to drop the `PasswordResetOtp` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "OtpPurpose" AS ENUM ('WORKER_SIGNUP');

-- DropForeignKey
ALTER TABLE "PasswordResetOtp" DROP CONSTRAINT "PasswordResetOtp_userId_fkey";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isAccountVerified" BOOLEAN NOT NULL DEFAULT false;

-- DropTable
DROP TABLE "PasswordResetOtp";

-- CreateTable
CREATE TABLE "WorkerSignupOtp" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "purpose" "OtpPurpose" NOT NULL DEFAULT 'WORKER_SIGNUP',
    "codeHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkerSignupOtp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WorkerSignupOtp_userId_idx" ON "WorkerSignupOtp"("userId");

-- CreateIndex
CREATE INDEX "WorkerSignupOtp_expiresAt_idx" ON "WorkerSignupOtp"("expiresAt");

-- AddForeignKey
ALTER TABLE "WorkerSignupOtp" ADD CONSTRAINT "WorkerSignupOtp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
