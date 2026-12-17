-- Migration 0002: owner onboarding data (additive, safe to re-run)
-- Structured profile data lives separately so existing businesses rows remain compatible.
CREATE TABLE IF NOT EXISTS business_profiles (
  business_id TEXT PRIMARY KEY REFERENCES businesses(id) ON DELETE CASCADE,
  contact_phone TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  holidays_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS business_hours (
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  day TEXT NOT NULL CHECK(day IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
  is_open INTEGER NOT NULL DEFAULT 0 CHECK(is_open IN (0,1)),
  opens_at TEXT,
  closes_at TEXT,
  PRIMARY KEY (business_id, day)
);

CREATE TABLE IF NOT EXISTS business_staff (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  phone TEXT NOT NULL,
  profile_consent INTEGER NOT NULL DEFAULT 0 CHECK(profile_consent IN (0,1)),
  photo_consent INTEGER NOT NULL DEFAULT 0 CHECK(photo_consent IN (0,1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_business_profiles_updated ON business_profiles(updated_at);
CREATE INDEX IF NOT EXISTS idx_business_staff_business ON business_staff(business_id);
