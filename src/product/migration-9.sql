-- Exact agreement acceptance is distinct from draft review and provider consent.
CREATE TABLE IF NOT EXISTS item_agreement_acceptances(
 draft_id TEXT NOT NULL,group_id TEXT NOT NULL,user_id TEXT NOT NULL,fingerprint TEXT NOT NULL,
 boundary_version INTEGER NOT NULL,accepted_at TEXT NOT NULL,PRIMARY KEY(draft_id,user_id),
 FOREIGN KEY(draft_id,group_id) REFERENCES item_quote_drafts(id,group_id),FOREIGN KEY(group_id,user_id) REFERENCES group_members(group_id,user_id));
CREATE TABLE IF NOT EXISTS item_payment_proposals(
 proposal_id TEXT PRIMARY KEY REFERENCES proposals(id),group_id TEXT NOT NULL REFERENCES groups(id),draft_id TEXT NOT NULL UNIQUE,
 fingerprint TEXT NOT NULL,created_at TEXT NOT NULL,FOREIGN KEY(draft_id,group_id) REFERENCES item_quote_drafts(id,group_id));
CREATE TABLE IF NOT EXISTS item_cleanup_receipts(
 id TEXT PRIMARY KEY,group_id TEXT NOT NULL REFERENCES groups(id),proposal_id TEXT NOT NULL REFERENCES proposals(id),
 resource_fingerprint TEXT NOT NULL,verified_at TEXT NOT NULL);
CREATE TRIGGER IF NOT EXISTS immutable_item_acceptance_u BEFORE UPDATE ON item_agreement_acceptances BEGIN SELECT RAISE(ABORT,'ITEM_ACCEPTANCE_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_acceptance_d BEFORE DELETE ON item_agreement_acceptances BEGIN SELECT RAISE(ABORT,'ITEM_ACCEPTANCE_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_payment_u BEFORE UPDATE ON item_payment_proposals BEGIN SELECT RAISE(ABORT,'ITEM_PAYMENT_BINDING_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_payment_d BEFORE DELETE ON item_payment_proposals BEGIN SELECT RAISE(ABORT,'ITEM_PAYMENT_BINDING_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_cleanup_u BEFORE UPDATE ON item_cleanup_receipts BEGIN SELECT RAISE(ABORT,'ITEM_CLEANUP_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_item_cleanup_d BEFORE DELETE ON item_cleanup_receipts BEGIN SELECT RAISE(ABORT,'ITEM_CLEANUP_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_bound_item_proposal_u BEFORE UPDATE OF goal_id,revision,package_id,result_json,explanation,explanation_source,created_at ON proposals
 WHEN EXISTS(SELECT 1 FROM item_payment_proposals b WHERE b.proposal_id=OLD.id) BEGIN SELECT RAISE(ABORT,'ITEM_PAYABLE_TERMS_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_bound_item_proposal_d BEFORE DELETE ON proposals
 WHEN EXISTS(SELECT 1 FROM item_payment_proposals b WHERE b.proposal_id=OLD.id) BEGIN SELECT RAISE(ABORT,'ITEM_PAYABLE_TERMS_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_bound_item_alloc_u BEFORE UPDATE ON proposal_allocations
 WHEN EXISTS(SELECT 1 FROM item_payment_proposals b WHERE b.proposal_id=OLD.proposal_id) BEGIN SELECT RAISE(ABORT,'ITEM_PAYABLE_ALLOCATION_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS immutable_bound_item_alloc_d BEFORE DELETE ON proposal_allocations
 WHEN EXISTS(SELECT 1 FROM item_payment_proposals b WHERE b.proposal_id=OLD.proposal_id) BEGIN SELECT RAISE(ABORT,'ITEM_PAYABLE_ALLOCATION_IMMUTABLE'); END;
