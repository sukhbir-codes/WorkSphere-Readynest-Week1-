ALTER TABLE team_members
    ADD COLUMN manager_id BIGINT REFERENCES team_members(id) ON DELETE SET NULL;

-- Assign the seeded employee (priya) to the seeded manager (sukhbir)
UPDATE team_members
SET manager_id = (SELECT id FROM team_members WHERE email = 'sukhbir@worksphere.io')
WHERE email = 'priya@worksphere.io';