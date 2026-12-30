-- Manual rollback for 0015_location_discovery.sql.
-- Kept outside migrations because Wrangler treats every .sql file in
-- migrations/ as a forward migration.
DROP INDEX IF EXISTS users_geohash_idx;
DROP INDEX IF EXISTS business_profiles_geohash_active_idx;
ALTER TABLE users DROP COLUMN geohash;
ALTER TABLE users DROP COLUMN location_updated_at;
ALTER TABLE users DROP COLUMN location_source;
ALTER TABLE users DROP COLUMN location_pincode;
ALTER TABLE users DROP COLUMN location_city;
ALTER TABLE users DROP COLUMN location_label;
ALTER TABLE users DROP COLUMN location_lng;
ALTER TABLE users DROP COLUMN location_lat;
ALTER TABLE business_profiles DROP COLUMN is_active;
ALTER TABLE business_profiles DROP COLUMN geohash;
ALTER TABLE business_profiles DROP COLUMN lng;
ALTER TABLE business_profiles DROP COLUMN lat;
