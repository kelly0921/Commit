-- Nonfinancial split drafts. No existing financial/commercial record is rewritten.
CREATE TABLE IF NOT EXISTS split_draft_versions(
 id TEXT PRIMARY KEY,group_id TEXT NOT NULL REFERENCES groups(id),proposal_id TEXT NOT NULL REFERENCES proposals(id),
 proposal_revision INTEGER NOT NULL,version INTEGER NOT NULL CHECK(version>0),source_hash TEXT NOT NULL CHECK(length(source_hash)=64),
 input_json TEXT NOT NULL CHECK(json_valid(input_json)),fingerprint TEXT NOT NULL CHECK(length(fingerprint)=64),
 created_by TEXT NOT NULL,created_at TEXT NOT NULL,
 UNIQUE(group_id,version),UNIQUE(id,group_id),FOREIGN KEY(group_id,created_by) REFERENCES group_members(group_id,user_id));
CREATE TABLE IF NOT EXISTS split_draft_reviews(
 draft_id TEXT NOT NULL,group_id TEXT NOT NULL,user_id TEXT NOT NULL,allocation_fingerprint TEXT NOT NULL CHECK(length(allocation_fingerprint)=64),
 boundary_version INTEGER NOT NULL CHECK(boundary_version>0),reviewed_at TEXT NOT NULL,
 PRIMARY KEY(draft_id,user_id),FOREIGN KEY(draft_id,group_id) REFERENCES split_draft_versions(id,group_id),
 FOREIGN KEY(group_id,user_id) REFERENCES group_members(group_id,user_id));
CREATE TRIGGER IF NOT EXISTS immutable_split_draft_update BEFORE UPDATE ON split_draft_versions BEGIN SELECT RAISE(ABORT,'SPLIT_DRAFT_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_split_draft_delete BEFORE DELETE ON split_draft_versions BEGIN SELECT RAISE(ABORT,'SPLIT_DRAFT_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_split_review_update BEFORE UPDATE ON split_draft_reviews BEGIN SELECT RAISE(ABORT,'SPLIT_REVIEW_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_split_review_delete BEFORE DELETE ON split_draft_reviews BEGIN SELECT RAISE(ABORT,'SPLIT_REVIEW_IMMUTABLE'); END;
