/*
  Warnings:

  - Added the required column `distanceKm` to the `Activity` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startLabel` to the `Activity` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Activity" ADD COLUMN     "agendaItems" TEXT[],
ADD COLUMN     "distanceKm" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "highlights" TEXT[],
ADD COLUMN     "signupCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "startLabel" TEXT NOT NULL;
