-- Extend the single sales ledger; do not create a second offline-sales table.
ALTER TABLE sales_transactions ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'other' CHECK (payment_method IN ('cash','upi','card','other'));
ALTER TABLE sales_transactions ADD COLUMN customer_type TEXT NOT NULL DEFAULT 'unknown' CHECK (customer_type IN ('walk_in','existing','unknown'));
ALTER TABLE sales_transactions ADD COLUMN staff_name TEXT NOT NULL DEFAULT '';
ALTER TABLE sales_transactions ADD COLUMN quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0);
ALTER TABLE sales_transactions ADD COLUMN gross_amount_minor INTEGER NOT NULL DEFAULT 0 CHECK (gross_amount_minor >= 0);
ALTER TABLE sales_transactions ADD COLUMN discount_minor INTEGER NOT NULL DEFAULT 0 CHECK (discount_minor >= 0);
ALTER TABLE sales_transactions ADD COLUMN notes TEXT NOT NULL DEFAULT '';
ALTER TABLE sales_transactions ADD COLUMN receipt_reference TEXT NOT NULL DEFAULT '';
ALTER TABLE sales_transactions ADD COLUMN void_reason TEXT NOT NULL DEFAULT '';
