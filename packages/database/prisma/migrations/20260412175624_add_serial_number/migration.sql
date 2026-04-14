-- CreateEnum
CREATE TYPE "SerialStatus" AS ENUM ('IN_STOCK', 'SOLD', 'RETURNED', 'DEFECTIVE');

-- CreateTable
CREATE TABLE "serial_number" (
    "id" SERIAL NOT NULL,
    "serial_no" VARCHAR(100) NOT NULL,
    "product_id" INTEGER NOT NULL,
    "warehouse_id" INTEGER,
    "status" "SerialStatus" NOT NULL DEFAULT 'IN_STOCK',
    "bill_id" INTEGER,
    "out_bill_id" INTEGER,
    "customer_id" INTEGER,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "serial_number_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "serial_number_product_id_idx" ON "serial_number"("product_id");

-- CreateIndex
CREATE INDEX "serial_number_serial_no_idx" ON "serial_number"("serial_no");

-- CreateIndex
CREATE INDEX "serial_number_status_idx" ON "serial_number"("status");

-- CreateIndex
CREATE UNIQUE INDEX "serial_number_serial_no_product_id_key" ON "serial_number"("serial_no", "product_id");

-- AddForeignKey
ALTER TABLE "serial_number" ADD CONSTRAINT "serial_number_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serial_number" ADD CONSTRAINT "serial_number_warehouse_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouse"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serial_number" ADD CONSTRAINT "serial_number_bill_id_fkey" FOREIGN KEY ("bill_id") REFERENCES "bill"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serial_number" ADD CONSTRAINT "serial_number_out_bill_id_fkey" FOREIGN KEY ("out_bill_id") REFERENCES "bill"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serial_number" ADD CONSTRAINT "serial_number_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;
