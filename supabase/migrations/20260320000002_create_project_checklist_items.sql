-- ============================================================
-- project_checklist_items
-- Checklist operativo por proyecto (seguimiento diario).
-- ============================================================

CREATE TABLE IF NOT EXISTS project_checklist_items (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   uuid        NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title        text        NOT NULL,
  is_completed boolean     NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_checklist_items_project_id
  ON project_checklist_items(project_id);
