-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'PUBLISHER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "AuditActionType" AS ENUM ('IDENTITY_APPLICATION_SUBMITTED', 'IDENTITY_APPLICATION_REVIEWED', 'PUBLISHER_APPLICATION_SUBMITTED', 'PUBLISHER_APPLICATION_REVIEWED', 'ACTIVITY_REVIEW_SUBMITTED', 'ACTIVITY_REVIEW_REVIEWED');

-- CreateEnum
CREATE TYPE "AuditTargetType" AS ENUM ('USER', 'ACTIVITY', 'IDENTITY_APPLICATION', 'PUBLISHER_APPLICATION', 'ACTIVITY_REVIEW');

-- AlterTable
ALTER TABLE "Activity" ADD COLUMN     "publishedAt" TIMESTAMP(3),
ADD COLUMN     "publisherApplicationId" TEXT,
ADD COLUMN     "publisherUserId" TEXT,
ADD COLUMN     "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'APPROVED';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "role" "UserRole" NOT NULL DEFAULT 'STUDENT';

-- CreateTable
CREATE TABLE "IdentityApplication" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "institutionName" TEXT NOT NULL,
    "identityType" TEXT NOT NULL,
    "credentialType" TEXT NOT NULL,
    "credentialValue" TEXT NOT NULL,
    "attachments" TEXT[],
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "rejectReason" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IdentityApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PublisherApplication" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "subjectType" TEXT NOT NULL,
    "subjectName" TEXT NOT NULL,
    "organizationName" TEXT NOT NULL,
    "materials" TEXT[],
    "publishQuota" INTEGER NOT NULL DEFAULT 0,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "rejectReason" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PublisherApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActivityReview" (
    "id" TEXT NOT NULL,
    "activityId" TEXT NOT NULL,
    "publisherUserId" TEXT NOT NULL,
    "reviewType" TEXT NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
    "payload" JSONB NOT NULL,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "rejectReason" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ActivityReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorUserId" TEXT NOT NULL,
    "actorRole" "UserRole" NOT NULL,
    "actionType" "AuditActionType" NOT NULL,
    "targetType" "AuditTargetType" NOT NULL,
    "targetId" TEXT NOT NULL,
    "beforeSnapshot" JSONB,
    "afterSnapshot" JSONB,
    "traceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IdentityApplication_userId_status_submittedAt_idx" ON "IdentityApplication"("userId", "status", "submittedAt");

-- CreateIndex
CREATE INDEX "PublisherApplication_userId_status_submittedAt_idx" ON "PublisherApplication"("userId", "status", "submittedAt");

-- CreateIndex
CREATE INDEX "ActivityReview_activityId_status_submittedAt_idx" ON "ActivityReview"("activityId", "status", "submittedAt");

-- CreateIndex
CREATE INDEX "ActivityReview_publisherUserId_status_submittedAt_idx" ON "ActivityReview"("publisherUserId", "status", "submittedAt");

-- CreateIndex
CREATE INDEX "AuditLog_targetType_targetId_createdAt_idx" ON "AuditLog"("targetType", "targetId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_actorUserId_createdAt_idx" ON "AuditLog"("actorUserId", "createdAt");

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_publisherApplicationId_fkey" FOREIGN KEY ("publisherApplicationId") REFERENCES "PublisherApplication"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_publisherUserId_fkey" FOREIGN KEY ("publisherUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdentityApplication" ADD CONSTRAINT "IdentityApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdentityApplication" ADD CONSTRAINT "IdentityApplication_reviewedBy_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublisherApplication" ADD CONSTRAINT "PublisherApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublisherApplication" ADD CONSTRAINT "PublisherApplication_reviewedBy_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityReview" ADD CONSTRAINT "ActivityReview_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "Activity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityReview" ADD CONSTRAINT "ActivityReview_publisherUserId_fkey" FOREIGN KEY ("publisherUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityReview" ADD CONSTRAINT "ActivityReview_reviewedBy_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
