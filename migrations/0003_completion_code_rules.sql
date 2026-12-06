-- Completion-code rotation, expiry, and lockout fields.
ALTER TABLE bookings ADD COLUMN completion_code_salt TEXT;
ALTER TABLE bookings ADD COLUMN completion_code_expires_at TEXT;
ALTER TABLE bookings ADD COLUMN completion_code_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE bookings ADD COLUMN completion_code_locked INTEGER NOT NULL DEFAULT 0;
