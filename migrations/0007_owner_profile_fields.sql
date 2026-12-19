ALTER TABLE business_profiles ADD COLUMN locality TEXT NOT NULL DEFAULT '';
ALTER TABLE business_profiles ADD COLUMN pin_code TEXT NOT NULL DEFAULT '';
ALTER TABLE business_profiles ADD COLUMN trade_licence TEXT NOT NULL DEFAULT '';
ALTER TABLE business_profiles ADD COLUMN gstin TEXT NOT NULL DEFAULT '';
ALTER TABLE business_profiles ADD COLUMN image_url TEXT NOT NULL DEFAULT '';
ALTER TABLE business_profiles ADD COLUMN type TEXT NOT NULL DEFAULT 'Unisex';
