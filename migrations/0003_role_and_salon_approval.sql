-- Phase 1 compatibility migration.
-- This migration is additive and must be applied once through Wrangler's migration history.
-- businesses.status already includes 'suspended'; owner logic must treat suspended as
-- unable to operate and not eligible for rejected-style resubmission.
-- TODO(Phase 5): decide whether AI previews extend preview_reservations or need ai_preview.
PRAGMA foreign_keys = ON;

ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'customer'
  CHECK (role IN ('customer','salon_owner','admin'));

ALTER TABLE businesses ADD COLUMN rejection_reason TEXT;
ALTER TABLE businesses ADD COLUMN reviewed_by TEXT REFERENCES users(id);
ALTER TABLE businesses ADD COLUMN reviewed_at TEXT;

-- Existing rows receive the safe default 'customer' via the column default.
