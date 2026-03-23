-- CreateEnum
CREATE TYPE "ActivityWorkflowStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'ONLINE', 'OFFLINE', 'REJECTED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuditActionType" ADD VALUE 'ACTIVITY_CREATED';
ALTER TYPE "AuditActionType" ADD VALUE 'ACTIVITY_UPDATED';
ALTER TYPE "AuditActionType" ADD VALUE 'ACTIVITY_TAKEN_DOWN';
ALTER TYPE "AuditActionType" ADD VALUE 'ACTIVITY_RESTORED';
ALTER TYPE "AuditActionType" ADD VALUE 'ACTIVITY_DELETED';

-- AlterTable
ALTER TABLE "Activity" ADD COLUMN     "workflowStatus" "ActivityWorkflowStatus" NOT NULL DEFAULT 'ONLINE';

-- CreateIndex
CREATE INDEX "Activity_publisherUserId_workflowStatus_updatedAt_idx" ON "Activity"("publisherUserId", "workflowStatus", "updatedAt");

-- CreateIndex
CREATE INDEX "Activity_publisherApplicationId_workflowStatus_updatedAt_idx" ON "Activity"("publisherApplicationId", "workflowStatus", "updatedAt");
