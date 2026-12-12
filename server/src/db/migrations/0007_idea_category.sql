-- An idea's optional category, picked from the same list goals use. Deleting the
-- category leaves the idea, without one.
ALTER TABLE ideas ADD COLUMN category_id bigint REFERENCES categories(id) ON DELETE SET NULL;
CREATE INDEX idx_ideas_category ON ideas(category_id);
