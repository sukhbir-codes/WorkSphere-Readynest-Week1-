ALTER TABLE team_members
    ADD COLUMN approval_status VARCHAR(20) NOT NULL DEFAULT 'APPROVED'
    CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED'));

UPDATE team_members
SET approval_status = 'APPROVED'
WHERE approval_status IS NULL;