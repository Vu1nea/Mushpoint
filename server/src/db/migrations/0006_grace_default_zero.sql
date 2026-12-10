-- New users start with no streak grace period. Existing rows keep their value.
ALTER TABLE settings ALTER COLUMN streak_grace_days SET DEFAULT 0;
