/*
  Warnings:

  - You are about to drop the column `template_data` on the `print_template` table. All the data in the column will be lost.
  - You are about to drop the column `template_type` on the `print_template` table. All the data in the column will be lost.
  - Added the required column `bill_type` to the `print_template` table without a default value. This is not possible if the table is not empty.
  - Added the required column `content` to the `print_template` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "print_template" DROP COLUMN "template_data",
DROP COLUMN "template_type",
ADD COLUMN     "bill_type" VARCHAR(30) NOT NULL,
ADD COLUMN     "content" JSONB NOT NULL;
