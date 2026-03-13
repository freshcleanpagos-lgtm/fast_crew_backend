-- AlterEnum
ALTER TYPE "WorkerCountry" ADD VALUE 'BO';

-- AlterTable
ALTER TABLE "WorkerBankAccount" ADD COLUMN     "accountType" TEXT,
ADD COLUMN     "bankName" TEXT;

-- AlterTable
ALTER TABLE "WorkerProfile" ADD COLUMN     "experienceYears" INTEGER,
ADD COLUMN     "serviceCategory" TEXT,
ADD COLUMN     "specialties" JSONB,
ADD COLUMN     "workerType" TEXT;
