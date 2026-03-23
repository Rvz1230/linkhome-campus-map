-- CreateEnum
CREATE TYPE "CheckInStatus" AS ENUM ('CHECKED_IN');

-- AlterEnum
ALTER TYPE "AuditActionType" ADD VALUE 'CHECK_IN_RECORDED';

-- AlterEnum
ALTER TYPE "AuditTargetType" ADD VALUE 'CHECK_IN_RECORD';

-- CreateTable
CREATE TABLE "CheckInRecord" (
    "id" TEXT NOT NULL,
    "activityId" TEXT NOT NULL,
    "signupId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "checkedInBy" TEXT,
    "status" "CheckInStatus" NOT NULL DEFAULT 'CHECKED_IN',
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CheckInRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CheckInRecord_signupId_key" ON "CheckInRecord"("signupId");

-- CreateIndex
CREATE INDEX "CheckInRecord_activityId_checkedAt_idx" ON "CheckInRecord"("activityId", "checkedAt");

-- CreateIndex
CREATE INDEX "CheckInRecord_userId_checkedAt_idx" ON "CheckInRecord"("userId", "checkedAt");

-- AddForeignKey
ALTER TABLE "CheckInRecord" ADD CONSTRAINT "CheckInRecord_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "Activity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckInRecord" ADD CONSTRAINT "CheckInRecord_signupId_fkey" FOREIGN KEY ("signupId") REFERENCES "Signup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckInRecord" ADD CONSTRAINT "CheckInRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckInRecord" ADD CONSTRAINT "CheckInRecord_checkedInBy_fkey" FOREIGN KEY ("checkedInBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
