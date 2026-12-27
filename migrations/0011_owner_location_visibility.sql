ALTER TABLE business_profiles ADD COLUMN location_url TEXT NOT NULL DEFAULT '';
ALTER TABLE business_profiles ADD COLUMN latitude REAL;
ALTER TABLE business_profiles ADD COLUMN longitude REAL;
ALTER TABLE business_profiles ADD COLUMN is_live INTEGER NOT NULL DEFAULT 1;
