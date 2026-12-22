ALTER TABLE vendor_candidates
    ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    ADD COLUMN approved_by VARCHAR(180),
    ADD COLUMN approved_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN rejected_by VARCHAR(180),
    ADD COLUMN rejected_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN rejection_reason VARCHAR(1000),
    ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN deleted_by VARCHAR(180),
    ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE vendor_candidates
    ADD CONSTRAINT ck_vendor_candidate_status
    CHECK (status IN ('PENDING', 'ACTIVE', 'REJECTED', 'CLOSED'));

CREATE INDEX ix_vendor_candidates_status_deleted
    ON vendor_candidates(status, is_deleted);
