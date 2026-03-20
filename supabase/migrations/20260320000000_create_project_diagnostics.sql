-- ============================================================
-- project_diagnostics
-- Tabla interna para el módulo de diagnóstico de proyectos.
-- Regla: 1 diagnóstico por proyecto (UNIQUE en project_id).
-- ============================================================

CREATE TABLE IF NOT EXISTS project_diagnostics (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id          uuid        NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,

  -- Control
  status              text        NOT NULL DEFAULT 'draft',

  -- Información del negocio
  business_name       text,
  business_type       text,
  main_offer          text,
  main_goal           text,

  -- Canales y ventas
  primary_channel     text,
  best_channel        text,
  uses_ads            boolean     NOT NULL DEFAULT false,
  uses_crm            boolean     NOT NULL DEFAULT false,
  sales_process       text,
  response_time       text,

  -- Objeciones y cuellos de botella
  top_objections      text,
  main_bottleneck     text,

  -- Métricas clave
  monthly_leads       integer,
  monthly_closes      integer,
  conversion_rate     numeric,

  -- Resultados del diagnóstico
  findings            text,
  opportunities       text,
  high_priority_actions text,
  next_step           text,

  -- Campos JSON flexibles
  social_links_json   jsonb       NOT NULL DEFAULT '{}'::jsonb,
  problems_json       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metrics_json        jsonb       NOT NULL DEFAULT '{}'::jsonb,
  raw_form_json       jsonb       NOT NULL DEFAULT '{}'::jsonb,

  -- Timestamps
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

-- ── Índice explícito sobre project_id ─────────────────────────────────────
-- La constraint UNIQUE ya crea un índice B-tree implícito.
-- Lo dejamos documentado pero no duplicamos:
-- CREATE INDEX IF NOT EXISTS idx_project_diagnostics_project_id
--   ON project_diagnostics(project_id);

-- ── Trigger para updated_at ────────────────────────────────────────────────
-- No se detectó una función/trigger compartida en el proyecto.
-- Si en el futuro se crea una función set_updated_at() genérica, activar esto:
--
-- CREATE OR REPLACE FUNCTION set_updated_at()
-- RETURNS TRIGGER LANGUAGE plpgsql AS $$
-- BEGIN
--   NEW.updated_at = now();
--   RETURN NEW;
-- END;
-- $$;
--
-- CREATE TRIGGER trg_project_diagnostics_updated_at
--   BEFORE UPDATE ON project_diagnostics
--   FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Row Level Security ─────────────────────────────────────────────────────
-- TODO: No se encontró un patrón de RLS establecido en el proyecto.
-- Activar RLS y definir políticas coherentes con el resto de tablas
-- internas antes de exponer esta tabla en producción.
--
-- ALTER TABLE project_diagnostics ENABLE ROW LEVEL SECURITY;
--
-- Ejemplo (ajustar según auth model real del proyecto):
-- CREATE POLICY "Solo equipo interno puede leer diagnósticos"
--   ON project_diagnostics FOR SELECT
--   USING (auth.role() = 'authenticated');
--
-- CREATE POLICY "Solo equipo interno puede escribir diagnósticos"
--   ON project_diagnostics FOR ALL
--   USING (auth.role() = 'authenticated');
