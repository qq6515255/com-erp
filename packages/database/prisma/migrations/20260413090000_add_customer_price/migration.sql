-- CreateTable
CREATE TABLE "customer_price" (
    "id" SERIAL NOT NULL,
    "customer_id" INTEGER NOT NULL,
    "product_id" INTEGER NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "min_quantity" INTEGER NOT NULL DEFAULT 1,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customer_price_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customer_price_customer_id_product_id_key" ON "customer_price"("customer_id", "product_id");

-- CreateIndex
CREATE INDEX "customer_price_customer_id_idx" ON "customer_price"("customer_id");

-- CreateIndex
CREATE INDEX "customer_price_product_id_idx" ON "customer_price"("product_id");

-- AddForeignKey
ALTER TABLE "customer_price" ADD CONSTRAINT "customer_price_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_price" ADD CONSTRAINT "customer_price_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
