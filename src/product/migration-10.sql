-- Record an itemized repricing before anyone can accept the replacement draft.
CREATE TABLE IF NOT EXISTS item_offer_applications(
  source_id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES groups(id),
  offer_id TEXT NOT NULL REFERENCES merchant_offer_versions(id),
  previous_source_id TEXT NOT NULL,
  previous_draft_id TEXT NOT NULL,
  draft_id TEXT NOT NULL UNIQUE,
  offer_snapshot_json TEXT NOT NULL CHECK(json_valid(offer_snapshot_json)),
  created_at TEXT NOT NULL,
  UNIQUE(offer_id,group_id),
  FOREIGN KEY(source_id,group_id) REFERENCES item_quote_sources(id,group_id),
  FOREIGN KEY(previous_source_id,group_id) REFERENCES item_quote_sources(id,group_id),
  FOREIGN KEY(previous_draft_id,group_id) REFERENCES item_quote_drafts(id,group_id),
  FOREIGN KEY(draft_id,group_id) REFERENCES item_quote_drafts(id,group_id)
);
CREATE TRIGGER IF NOT EXISTS immutable_item_offer_application_u BEFORE UPDATE ON item_offer_applications
  BEGIN SELECT RAISE(ABORT,'ITEM_OFFER_APPLICATION_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_offer_application_d BEFORE DELETE ON item_offer_applications
  BEGIN SELECT RAISE(ABORT,'ITEM_OFFER_APPLICATION_IMMUTABLE'); END;
