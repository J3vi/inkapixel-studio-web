-- ============================================================
-- project_resources
-- Recursos/enlaces del proyecto (carpetas Drive, videos, etc.)
-- ============================================================

CREATE TABLE IF NOT EXISTS project_resources (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  uuid        NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  url         text        NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_resources_project_id
  ON project_resources(project_id);
