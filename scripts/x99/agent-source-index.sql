-- Optional X99 acceleration for frequent Hermes source lookups.
-- Independent of upstream migrations. SQLite maintains it with normal agent writes.
-- To revert, DROP INDEX IF EXISTS idx_x99_agent_source;
CREATE INDEX IF NOT EXISTS idx_x99_agent_source ON agents (
  json_extract(record_json, '$.labels."hermes.source"'), workspace_id,
  provider, id, internal, archived_at, background, last_status
) WHERE internal = 0 AND workspace_id IS NOT NULL;

-- Unfiltered history also counts by workspace. Keep large agent records out of this scan.
-- To revert, DROP INDEX IF EXISTS idx_x99_workspace_count;
CREATE INDEX IF NOT EXISTS idx_x99_workspace_count ON agents (
  workspace_id, archived_at, internal, background, provider, last_status, id
) WHERE internal = 0 AND workspace_id IS NOT NULL;
