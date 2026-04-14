-- CreateTable
CREATE TABLE "bill_reference" (
    "id" SERIAL NOT NULL,
    "source_bill_id" INTEGER NOT NULL,
    "target_bill_id" INTEGER NOT NULL,
    "reference_type" VARCHAR(20) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bill_reference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bill_reference_source_bill_id_target_bill_id_key" ON "bill_reference"("source_bill_id", "target_bill_id");

-- AddForeignKey
ALTER TABLE "bill_reference" ADD CONSTRAINT "bill_reference_source_bill_id_fkey" FOREIGN KEY ("source_bill_id") REFERENCES "bill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bill_reference" ADD CONSTRAINT "bill_reference_target_bill_id_fkey" FOREIGN KEY ("target_bill_id") REFERENCES "bill"("id") ON DELETE CASCADE ON UPDATE CASCADE;
