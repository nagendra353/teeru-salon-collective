-- Location-aware discovery. Location is optional and never blocks signup.
ALTER TABLE users ADD COLUMN location_lat REAL;
ALTER TABLE users ADD COLUMN location_lng REAL;
ALTER TABLE users ADD COLUMN location_label TEXT;
ALTER TABLE users ADD COLUMN location_city TEXT;
ALTER TABLE users ADD COLUMN location_pincode TEXT;
ALTER TABLE users ADD COLUMN location_source TEXT CHECK (location_source IS NULL OR location_source IN ('gps','manual','ip'));
ALTER TABLE users ADD COLUMN location_updated_at TEXT;
ALTER TABLE users ADD COLUMN geohash TEXT;
CREATE INDEX IF NOT EXISTS users_geohash_idx ON users(geohash);

-- business_profiles is Teeru's salon profile table (the task's `salons` table).
ALTER TABLE business_profiles ADD COLUMN lat REAL;
ALTER TABLE business_profiles ADD COLUMN lng REAL;
ALTER TABLE business_profiles ADD COLUMN geohash TEXT;
ALTER TABLE business_profiles ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1;
CREATE INDEX IF NOT EXISTS business_profiles_geohash_active_idx ON business_profiles(geohash, is_active);
