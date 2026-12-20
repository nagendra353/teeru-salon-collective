-- Persist the owner-facing staff availability note without changing existing staff records.
ALTER TABLE business_staff ADD COLUMN availability TEXT NOT NULL DEFAULT '';
