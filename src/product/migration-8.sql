-- Itemized nonfinancial quote pilot; no legacy commercial/financial row is rewritten.
CREATE TABLE IF NOT EXISTS item_quote_sources(
 id TEXT PRIMARY KEY,group_id TEXT NOT NULL REFERENCES groups(id),version INTEGER NOT NULL CHECK(version>0),
 template_id TEXT NOT NULL,template_json TEXT NOT NULL CHECK(json_valid(template_json)),issued_at TEXT NOT NULL,expires_at TEXT NOT NULL,
 created_by TEXT NOT NULL,UNIQUE(group_id,version),UNIQUE(id,group_id),FOREIGN KEY(group_id,created_by) REFERENCES group_members(group_id,user_id));
CREATE TABLE IF NOT EXISTS item_quote_drafts(
 id TEXT PRIMARY KEY,group_id TEXT NOT NULL REFERENCES groups(id),source_id TEXT NOT NULL,version INTEGER NOT NULL CHECK(version>0),
 goal_revision INTEGER NOT NULL,context_hash TEXT NOT NULL CHECK(length(context_hash)=64),configuration_json TEXT NOT NULL CHECK(json_valid(configuration_json)),
 fingerprint TEXT NOT NULL CHECK(length(fingerprint)=64),created_by TEXT NOT NULL,created_at TEXT NOT NULL,
 UNIQUE(group_id,version),UNIQUE(id,group_id),FOREIGN KEY(source_id,group_id) REFERENCES item_quote_sources(id,group_id),FOREIGN KEY(group_id,created_by) REFERENCES group_members(group_id,user_id));
CREATE TABLE IF NOT EXISTS item_quote_reviews(
 draft_id TEXT NOT NULL,group_id TEXT NOT NULL,user_id TEXT NOT NULL,fingerprint TEXT NOT NULL,
 boundary_version INTEGER NOT NULL,reviewed_at TEXT NOT NULL,PRIMARY KEY(draft_id,user_id),
 FOREIGN KEY(draft_id,group_id) REFERENCES item_quote_drafts(id,group_id),FOREIGN KEY(group_id,user_id) REFERENCES group_members(group_id,user_id));
CREATE TRIGGER IF NOT EXISTS immutable_item_source_u BEFORE UPDATE ON item_quote_sources BEGIN SELECT RAISE(ABORT,'ITEM_SOURCE_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_source_d BEFORE DELETE ON item_quote_sources BEGIN SELECT RAISE(ABORT,'ITEM_SOURCE_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_draft_u BEFORE UPDATE ON item_quote_drafts BEGIN SELECT RAISE(ABORT,'ITEM_DRAFT_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_draft_d BEFORE DELETE ON item_quote_drafts BEGIN SELECT RAISE(ABORT,'ITEM_DRAFT_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_review_u BEFORE UPDATE ON item_quote_reviews BEGIN SELECT RAISE(ABORT,'ITEM_REVIEW_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_review_d BEFORE DELETE ON item_quote_reviews BEGIN SELECT RAISE(ABORT,'ITEM_REVIEW_IMMUTABLE'); END;
