/*
  Warnings:

  - Added the required column `birthDate` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN "birthDate" TIMESTAMP;
UPDATE "User" SET "birthDate" = '1999-01-01';
ALTER TABLE "User" ALTER COLUMN "birthDate" SET NOT NULL;

