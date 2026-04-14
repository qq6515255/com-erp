-- CreateEnum
CREATE TYPE "PriceType" AS ENUM ('RETAIL', 'WHOLESALE', 'MEMBER', 'VIP', 'CUSTOM');

-- CreateTable
CREATE TABLE "location" (
    "id" SERIAL NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "warehouse_id" INTEGER NOT NULL,
    "zone" VARCHAR(50),
    "aisle" VARCHAR(50),
    "shelf" VARCHAR(50),
    "level" VARCHAR(20),
    "position" VARCHAR(20),
    "capacity" DECIMAL(12,2),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "location_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "location_warehouse_id_idx" ON "location"("warehouse_id");

-- CreateIndex
CREATE INDEX "location_code_idx" ON "location"("code");

-- CreateIndex
CREATE UNIQUE INDEX "location_code_warehouse_id_key" ON "location"("code", "warehouse_id");

-- AddForeignKey
ALTER TABLE "location" ADD CONSTRAINT "location_warehouse_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
