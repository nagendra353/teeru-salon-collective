ALTER TABLE branches ADD COLUMN chair_capacity INTEGER NOT NULL DEFAULT 2 CHECK (chair_capacity BETWEEN 1 AND 20);
ALTER TABLE bookings ADD COLUMN member_count INTEGER NOT NULL DEFAULT 1 CHECK (member_count BETWEEN 1 AND 20);
ALTER TABLE bookings ADD COLUMN members_json TEXT NOT NULL DEFAULT '[]';
DROP INDEX IF EXISTS bookings_branch_slot_idx;
CREATE TABLE IF NOT EXISTS booking_chairs (
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  branch_id TEXT NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  booking_date TEXT NOT NULL,
  booking_time TEXT NOT NULL,
  chair_number INTEGER NOT NULL CHECK (chair_number > 0),
  PRIMARY KEY (booking_id, chair_number),
  UNIQUE (branch_id, booking_date, booking_time, chair_number)
);
CREATE INDEX IF NOT EXISTS booking_chairs_slot_idx ON booking_chairs(branch_id, booking_date, booking_time);

