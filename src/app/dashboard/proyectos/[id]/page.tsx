"use client";

import ProjectChecklistCard, {
  type ChecklistItem,
} from "@/components/dashboard/projects/project-checklist-card";
import ProjectNextStepsCard, {
  type NextStep,
} from "@/components/dashboard/projects/project-next-steps-card";
import ProjectClientAssetsCard, {
  type ClientAsset,
} from "@/components/dashboard/projects/project-client-assets-card";
import ProjectDeliverablesCard, {
  type ProjectDeliverable,
} from "@/components/dashboard/projects/project-deliverables-card";
import ProjectOperativeCard from "@/components/dashboard/projects/project-operative-card";
import ProjectResourcesCard, {
  type ProjectResource,
} from "@/components/dashboard/projects/project-resources-card";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

// ── Types ──────────────────────────────────────────────────────────────────

type DiagnosticSummary = {
  status: string;
  main_goal: string | null;
  primary_channel: string | null;
  main_bottleneck: string | null;
  next_step: string | null;
  high_priority_actions: string | null;
};

type Project = {
  id: string;
  name: string;
  description: string | null;
  project_status: string;
  progress: number;
  current_phase: string | null;
  current_task: string | null;
  next_step: string | null;
  start_date: string | null;
  due_date: string | null;
  results_date: string | null;
  notes: string | null;
  offer_type: string | null;
  offer_plan: string | null;
  contracted_phase: number | null;
  offer_price: number | null;
  external_costs: number | null;
  clients: { id: string; business_name: string } | null;
  client_assets: ClientAsset[];
  deliverables: ProjectDeliverable[];
  resources:   ProjectResource[];
  checklist:   ChecklistItem[];
  next_steps:  NextStep[];
};

type ProjectStatus =
  | "planning"
  | "active"
  | "paused"
  | "review"
  | "done"
  | "cancelled";

// ── Constants ──────────────────────────────────────────────────────────────

const PHASES = [
  "Diagnóstico",
  "Recolección de activos",
  "Estrategia y estructura",
  "Implementación",
  "Revisión y ajustes",
  "Seguimiento y optimización",
];

const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: "Planificando",
  active: "Activo",
  paused: "Pausado",
  review: "En revisión",
  done: "Completado",
  cancelled: "Cancelado",
};

const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  planning: "text-slate-400  bg-slate-400/10   border-slate-400/20",
  active: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  paused: "text-yellow-400 bg-yellow-400/10  border-yellow-400/20",
  review: "text-sky-400    bg-sky-400/10     border-sky-400/20",
  done: "text-violet-400 bg-violet-400/10  border-violet-400/20",
  cancelled: "text-red-400/70 bg-red-400/10     border-red-400/20",
};

const PROJECT_STATUSES = Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[];

const DIAG_STATUS_LABELS: Record<string, string> = {
  draft: "Borrador",
  in_review: "En revisión",
  completed: "Completado",
};

const DIAG_STATUS_STYLES: Record<string, string> = {
  draft: "text-slate-400   bg-slate-400/10   border-slate-400/20",
  in_review: "text-sky-400     bg-sky-400/10     border-sky-400/20",
  completed: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
};

// ── Helper components ──────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">
      {children}
    </p>
  );
}

function DiagnosticSummaryCard({
  diagnostic,
  projectId,
}: {
  diagnostic: DiagnosticSummary | null;
  projectId: string;
}) {
  const diagHref = `/dashboard/proyectos/${projectId}/diagnostico`;
  const statusCls =
    DIAG_STATUS_STYLES[diagnostic?.status ?? ""] ?? DIAG_STATUS_STYLES.draft;
  const statusText =
    DIAG_STATUS_LABELS[diagnostic?.status ?? ""] ?? diagnostic?.status ?? "";

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-4 grid gap-3">
      {/* Cabecera */}
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
          Diagnóstico
        </p>
        <Link
          href={diagHref}
          className="text-[10px] font-semibold text-slate-600 hover:text-slate-300 transition-colors duration-150"
        >
          Abrir →
        </Link>
      </div>

      {/* Sin diagnóstico */}
      {!diagnostic && (
        <p className="text-xs text-slate-600 italic">Sin diagnóstico registrado.</p>
      )}

      {/* Con diagnóstico */}
      {diagnostic && (
        <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
          <span className={`self-start border rounded-full text-[10px] font-semibold px-2 py-0.5 ${statusCls}`}>
            {statusText}
          </span>

          {diagnostic.main_goal && (
            <p className="text-xs text-slate-500 leading-relaxed">
              <span className="text-slate-600 uppercase tracking-wide text-[9px] font-semibold mr-1">Objetivo:</span>
              {diagnostic.main_goal}
            </p>
          )}

          {diagnostic.primary_channel && (
            <p className="text-xs text-slate-500">
              <span className="text-slate-600 uppercase tracking-wide text-[9px] font-semibold mr-1">Canal:</span>
              {diagnostic.primary_channel}
            </p>
          )}

          {!diagnostic.main_goal && !diagnostic.primary_channel && (
            <p className="text-xs text-slate-600 italic">Sin contenido aún.</p>
          )}
        </div>
      )}
    </div>
  );
}

function OperativeItem({
  label,
  value,
  empty,
}: {
  label: string;
  value: string | null | undefined;
  empty: string;
}) {
  return (
    <div className="px-5 py-4 grid gap-1.5">
      <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
        {label}
      </p>
      {value ? (
        <p className="text-sm text-slate-200 leading-relaxed">{value}</p>
      ) : (
        <p className="text-sm text-slate-500 italic">{empty}</p>
      )}
    </div>
  );
}

function OperativePanel({
  priority,
  nextStep,
  bottleneck,
  projectId,
  onSave,
}: {
  priority: string | null | undefined;
  nextStep: string | null | undefined;
  bottleneck: string | null | undefined;
  projectId: string;
  onSave: (patch: { main_bottleneck: string | null }) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState(false);
  const [draft, setDraft] = useState({ bottleneck: bottleneck ?? "" });

  function handleEdit() {
    setDraft({ bottleneck: bottleneck ?? "" });
    setSaveErr(false);
    setEditing(true);
  }

  function handleCancel() {
    setEditing(false);
    setSaveErr(false);
  }

  async function handleSave() {
    setSaving(true);
    setSaveErr(false);

    const bottleneckVal = draft.bottleneck.trim() || null;

    const { error } = await supabase
      .from("project_diagnostics")
      .upsert(
        { project_id: projectId, main_bottleneck: bottleneckVal },
        { onConflict: "project_id" },
      );

    setSaving(false);
    if (error) { setSaveErr(true); return; }

    onSave({ main_bottleneck: bottleneckVal });
    setEditing(false);
  }

  // ── Unified render ──
  return (
    <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] mb-5">
      <div className="px-5 pt-4 pb-1">
        <SectionLabel>Estado operativo</SectionLabel>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.07]">
        <OperativeItem
          label="Prioridad actual"
          value={priority}
          empty="Sin paso activo en la cola"
        />
        <OperativeItem
          label="Siguiente paso"
          value={nextStep}
          empty="Cola vacía"
        />

        {/* Bloqueo principal — editable inline */}
        <div className="px-5 py-4 grid gap-1.5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
              Bloqueo principal
            </p>
            {!editing ? (
              <button
                onClick={handleEdit}
                className="text-[10px] text-slate-600 hover:text-slate-400 transition-colors"
              >
                Editar
              </button>
            ) : saveErr ? (
              <span className="text-[10px] text-red-400">Error al guardar</span>
            ) : null}
          </div>

          {!editing ? (
            bottleneck
              ? <p className="text-sm text-slate-200 leading-relaxed">{bottleneck}</p>
              : <p className="text-sm text-slate-500 italic">Sin bloqueo registrado</p>
          ) : (
            <div className="grid gap-2">
              <textarea
                autoFocus
                value={draft.bottleneck}
                onChange={(e) => setDraft({ bottleneck: e.target.value })}
                rows={3}
                placeholder="¿Qué está frenando el avance?"
                className="w-full rounded-xl border border-white/[0.15] bg-white/[0.06]
                           px-3 py-2 text-sm text-white placeholder:text-slate-500
                           leading-relaxed resize-none outline-none
                           focus:border-slate-400 transition-colors"
              />
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={handleCancel}
                  className="px-2.5 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors
                              ${saving
                                ? "bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed"
                                : "bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25"
                              }`}
                >
                  {saving ? "…" : "Guardar"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function DatesCard({
  projectId,
  start_date,
  due_date,
  results_date,
  onSave,
}: {
  projectId: string;
  start_date: string | null;
  due_date: string | null;
  results_date: string | null;
  onSave: (patch: {
    start_date: string | null;
    due_date: string | null;
    results_date: string | null;
  }) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState(false);
  const [draft, setDraft] = useState({
    start_date: start_date ?? "",
    due_date: due_date ?? "",
    results_date: results_date ?? "",
  });

  function handleEdit() {
    setDraft({
      start_date: start_date ?? "",
      due_date: due_date ?? "",
      results_date: results_date ?? "",
    });
    setSaveErr(false);
    setEditing(true);
  }

  function handleCancel() {
    setEditing(false);
    setSaveErr(false);
  }

  async function handleSave() {
    setSaving(true);
    setSaveErr(false);
    const patch = {
      start_date: draft.start_date || null,
      due_date: draft.due_date || null,
      results_date: draft.results_date || null,
    };
    const { error } = await supabase
      .from("projects")
      .update(patch)
      .eq("id", projectId);
    setSaving(false);
    if (error) {
      setSaveErr(true);
      return;
    }
    onSave(patch);
    setEditing(false);
  }

  // ── Read mode ──
  if (!editing) {
    const hasDates = start_date || due_date || results_date;
    return (
      <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">
        <div className="flex items-center justify-between">
          <SectionLabel>Fechas</SectionLabel>
          <button
            onClick={handleEdit}
            className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
          >
            Editar
          </button>
        </div>
        {hasDates ? (
          <div className="grid gap-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">Inicio</span>
              <span
                className={`text-sm tabular-nums ${start_date ? "text-slate-300" : "text-slate-600 italic"}`}
              >
                {formatDate(start_date) ?? "—"}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">
                Objetivo de entrega
              </span>
              <span
                className={`text-sm font-medium tabular-nums ${due_date ? "text-slate-200" : "text-slate-600 italic"}`}
              >
                {formatDate(due_date) ?? "—"}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">
                Primeros resultados
              </span>
              <span
                className={`text-sm font-medium tabular-nums ${results_date ? "text-slate-200" : "text-slate-600 italic"}`}
              >
                {formatDate(results_date) ?? "—"}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-600 italic">
            Sin fechas registradas.
          </p>
        )}
      </div>
    );
  }

  // ── Edit mode ──
  return (
    <div className="rounded-2xl border border-white/[0.12] bg-white/[0.03] px-5 py-5 grid gap-4">
      <div className="flex items-center justify-between">
        <SectionLabel>Editar — fechas</SectionLabel>
        {saveErr && (
          <span className="text-[10px] text-red-400">Error al guardar</span>
        )}
      </div>

      <div className="grid gap-3.5">
        <div className="grid gap-1.5">
          <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
            Inicio
          </label>
          <input
            type="date"
            value={draft.start_date}
            onChange={(e) =>
              setDraft((d) => ({ ...d, start_date: e.target.value }))
            }
            className="w-full rounded-xl border border-white/[0.10] bg-white/[0.04]
                       px-3 py-2 text-sm text-white outline-none
                       focus:border-slate-400 transition-colors [color-scheme:dark]"
          />
        </div>
        <div className="grid gap-1.5">
          <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
            Objetivo de entrega
          </label>
          <input
            type="date"
            value={draft.due_date}
            onChange={(e) =>
              setDraft((d) => ({ ...d, due_date: e.target.value }))
            }
            className="w-full rounded-xl border border-white/[0.10] bg-white/[0.04]
                       px-3 py-2 text-sm text-white outline-none
                       focus:border-slate-400 transition-colors [color-scheme:dark]"
          />
        </div>
        <div className="grid gap-1.5">
          <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
            Primeros resultados
          </label>
          <input
            type="date"
            value={draft.results_date}
            onChange={(e) =>
              setDraft((d) => ({ ...d, results_date: e.target.value }))
            }
            className="w-full rounded-xl border border-white/[0.10] bg-white/[0.04]
                       px-3 py-2 text-sm text-white outline-none
                       focus:border-slate-400 transition-colors [color-scheme:dark]"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 justify-end pt-1 border-t border-white/[0.07]">
        <button
          onClick={handleCancel}
          className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors
                      ${
                        saving
                          ? "bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed"
                          : "bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25"
                      }`}
        >
          {saving ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </div>
  );
}

function OfferCard({
  projectId,
  offer_type,
  offer_plan,
  contracted_phase,
  offer_price,
  external_costs,
  onSave,
}: {
  projectId: string;
  offer_type: string | null;
  offer_plan: string | null;
  contracted_phase: number | null;
  offer_price: number | null;
  external_costs: number | null;
  onSave: (patch: {
    offer_type: string | null;
    offer_plan: string | null;
    contracted_phase: number | null;
    offer_price: number | null;
    external_costs: number | null;
  }) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState(false);
  const [draft, setDraft] = useState({
    offer_type: offer_type ?? "",
    offer_plan: offer_plan ?? "",
    contracted_phase: contracted_phase != null ? String(contracted_phase) : "",
    offer_price: offer_price != null ? String(offer_price) : "",
    external_costs: external_costs != null ? String(external_costs) : "",
  });

  function handleEdit() {
    setDraft({
      offer_type: offer_type ?? "",
      offer_plan: offer_plan ?? "",
      contracted_phase: contracted_phase != null ? String(contracted_phase) : "",
      offer_price: offer_price != null ? String(offer_price) : "",
      external_costs: external_costs != null ? String(external_costs) : "",
    });
    setSaveErr(false);
    setEditing(true);
  }

  function handleCancel() {
    setEditing(false);
    setSaveErr(false);
  }

  async function handleSave() {
    setSaving(true);
    setSaveErr(false);
    const patch = {
      offer_type: draft.offer_type.trim() || null,
      offer_plan: draft.offer_plan || null,
      contracted_phase: draft.contracted_phase ? parseInt(draft.contracted_phase, 10) : null,
      offer_price: draft.offer_price ? parseFloat(draft.offer_price) : null,
      external_costs: draft.external_costs ? parseFloat(draft.external_costs) : null,
    };
    const { error } = await supabase.from("projects").update(patch).eq("id", projectId);
    setSaving(false);
    if (error) { setSaveErr(true); return; }
    onSave(patch);
    setEditing(false);
  }

  // ── Read mode ──
  if (!editing) {
    const hasData =
      offer_type || offer_plan || contracted_phase != null ||
      offer_price != null || external_costs != null;
    return (
      <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">
        <div className="flex items-center justify-between">
          <SectionLabel>Oferta</SectionLabel>
          <button
            onClick={handleEdit}
            className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
          >
            Editar
          </button>
        </div>
        {hasData ? (
          <div className="grid gap-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">Tipo</span>
              <span className={`text-sm ${offer_type ? "text-slate-300" : "text-slate-600 italic"}`}>
                {offer_type ?? "Sin definir"}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">Plan</span>
              <span className={`text-sm capitalize ${offer_plan ? "text-slate-300" : "text-slate-600 italic"}`}>
                {offer_plan ?? "Sin definir"}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">Fase contratada</span>
              <span className={`text-sm tabular-nums ${contracted_phase != null ? "text-slate-300" : "text-slate-600 italic"}`}>
                {contracted_phase != null ? `Fase ${contracted_phase}` : "Sin definir"}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">Precio</span>
              <span className={`text-sm tabular-nums ${offer_price != null ? "text-slate-200 font-medium" : "text-slate-600 italic"}`}>
                {offer_price != null
                  ? `S/ ${offer_price.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`
                  : "Sin definir"}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">Costos externos</span>
              <span className={`text-sm tabular-nums ${external_costs != null ? "text-slate-300" : "text-slate-600 italic"}`}>
                {external_costs != null
                  ? `S/ ${external_costs.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`
                  : "Sin definir"}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-600 italic">Sin datos de oferta registrados.</p>
        )}
      </div>
    );
  }

  // ── Edit mode ──
  const inputCls =
    "w-full rounded-xl border border-white/[0.10] bg-white/[0.04] px-3 py-2 text-sm text-white outline-none focus:border-slate-400 transition-colors";
  const labelCls =
    "text-[10px] font-semibold tracking-widest uppercase text-slate-500";

  return (
    <div className="rounded-2xl border border-white/[0.12] bg-white/[0.03] px-5 py-5 grid gap-4">
      <div className="flex items-center justify-between">
        <SectionLabel>Editar — oferta</SectionLabel>
        {saveErr && <span className="text-[10px] text-red-400">Error al guardar</span>}
      </div>

      <div className="grid gap-3.5">
        <div className="grid gap-1.5">
          <label className={labelCls}>Tipo de oferta</label>
          <input
            type="text"
            value={draft.offer_type}
            onChange={(e) => setDraft((d) => ({ ...d, offer_type: e.target.value }))}
            placeholder="Ej: Sitio web, Branding…"
            className={inputCls}
          />
        </div>
        <div className="grid gap-1.5">
          <label className={labelCls}>Plan</label>
          <select
            value={draft.offer_plan}
            onChange={(e) => setDraft((d) => ({ ...d, offer_plan: e.target.value }))}
            className={`${inputCls} [color-scheme:dark]`}
          >
            <option value="">Sin definir</option>
            <option value="base">Base</option>
            <option value="premium">Premium</option>
          </select>
        </div>
        <div className="grid gap-1.5">
          <label className={labelCls}>Fase contratada</label>
          <input
            type="number"
            min={1}
            value={draft.contracted_phase}
            onChange={(e) => setDraft((d) => ({ ...d, contracted_phase: e.target.value }))}
            placeholder="Ej: 3"
            className={`${inputCls} [color-scheme:dark]`}
          />
        </div>
        <div className="grid gap-1.5">
          <label className={labelCls}>Precio (S/)</label>
          <input
            type="number"
            min={0}
            step={0.01}
            value={draft.offer_price}
            onChange={(e) => setDraft((d) => ({ ...d, offer_price: e.target.value }))}
            placeholder="0.00"
            className={`${inputCls} [color-scheme:dark]`}
          />
        </div>
        <div className="grid gap-1.5">
          <label className={labelCls}>Costos externos (S/)</label>
          <input
            type="number"
            min={0}
            step={0.01}
            value={draft.external_costs}
            onChange={(e) => setDraft((d) => ({ ...d, external_costs: e.target.value }))}
            placeholder="0.00"
            className={`${inputCls} [color-scheme:dark]`}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 justify-end pt-1 border-t border-white/[0.07]">
        <button
          onClick={handleCancel}
          className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors
                      ${saving
                        ? "bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed"
                        : "bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25"
                      }`}
        >
          {saving ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [diagnostic, setDiagnostic] = useState<DiagnosticSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  useEffect(() => {
    if (id) load(id);
  }, [id]);

  async function load(projectId: string) {
    setLoading(true);

    const [
      { data, error },
      { data: diagData },
      { data: resourcesData },
      { data: checklistData },
      { data: nextStepsData },
    ] = await Promise.all([
      supabase
        .from("projects")
        .select(
          `
          id, name, description, project_status, progress,
          current_phase, current_task, next_step,
          start_date, due_date, results_date, notes,
          offer_type, offer_plan, contracted_phase, offer_price, external_costs,
          clients(id, business_name),
          project_client_assets(id, label, is_received, sort_order, created_at),
          project_deliverables(id, label, done, sort_order, created_at)
        `,
        )
        .eq("id", projectId)
        .single(),
      supabase
        .from("project_diagnostics")
        .select(
          "status, main_goal, primary_channel, main_bottleneck, next_step, high_priority_actions",
        )
        .eq("project_id", projectId)
        .maybeSingle(),
      supabase
        .from("project_resources")
        .select("id, name, url, created_at")
        .eq("project_id", projectId)
        .order("created_at", { ascending: true }),
      supabase
        .from("project_checklist_items")
        .select("id, title, is_completed, sort_order, created_at")
        .eq("project_id", projectId)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("project_next_steps")
        .select("id, title, status, sort_order, completed_at, created_at")
        .eq("project_id", projectId)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);

    setLoading(false);
    console.log("PROJECT_LOAD_DEBUG", {
      error,
      data,
      diagData,
      resourcesData,
      checklistData,
      nextStepsData,
      projectId,
    })
    if (error || !data) {
      setNotFound(true);
      return;
    }

    const rawAssets = Array.isArray(data.project_client_assets)
      ? data.project_client_assets
      : [];
    const rawDeliverables = Array.isArray(data.project_deliverables)
      ? data.project_deliverables
      : [];
    setProject({
      ...data,
      clients: Array.isArray(data.clients)
        ? (data.clients[0] ?? null)
        : data.clients,
      client_assets: (rawAssets as ClientAsset[]).sort(
        (a, b) =>
          a.sort_order - b.sort_order ||
          a.created_at.localeCompare(b.created_at),
      ),
      deliverables: (rawDeliverables as ProjectDeliverable[]).sort(
        (a, b) =>
          a.sort_order - b.sort_order ||
          a.created_at.localeCompare(b.created_at),
      ),
      resources:   (resourcesData  ?? []) as ProjectResource[],
      checklist:   (checklistData  ?? []) as ChecklistItem[],
      next_steps:  (nextStepsData  ?? []) as NextStep[],
    } as Project);
    setDiagnostic(diagData ?? null);
  }

  function handleDiagnosticChange(patch: {
    high_priority_actions: string | null;
    main_bottleneck: string | null;
  }) {
    setDiagnostic((d) =>
      d
        ? { ...d, ...patch }
        : {
            status: "draft",
            main_goal: null,
            primary_channel: null,
            next_step: null,
            ...patch,
          },
    );
  }

  function handleNotesChange(notes: string | null) {
    setProject((p) => (p ? { ...p, notes } : p));
  }

  function handleDatesSave(patch: {
    start_date: string | null;
    due_date: string | null;
    results_date: string | null;
  }) {
    setProject((p) => (p ? { ...p, ...patch } : p));
  }

  function handleOfferSave(patch: {
    offer_type: string | null;
    offer_plan: string | null;
    contracted_phase: number | null;
    offer_price: number | null;
    external_costs: number | null;
  }) {
    setProject((p) => (p ? { ...p, ...patch } : p));
  }

  function handleOperativePanelSave(patch: { main_bottleneck: string | null }) {
    setDiagnostic((d) =>
      d
        ? { ...d, main_bottleneck: patch.main_bottleneck }
        : {
            status: "draft",
            main_goal: null,
            primary_channel: null,
            next_step: null,
            high_priority_actions: null,
            main_bottleneck: patch.main_bottleneck,
          },
    );
  }

  async function handleStatusChange(newStatus: string) {
    if (!project) return;
    const prev = project.project_status;
    setProject((p) => (p ? { ...p, project_status: newStatus } : p));
    setSavingStatus(true);
    const { error } = await supabase
      .from("projects")
      .update({ project_status: newStatus })
      .eq("id", project.id);
    setSavingStatus(false);
    if (error) setProject((p) => (p ? { ...p, project_status: prev } : p));
  }

  // ── Loading / error states ──

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-slate-500 text-sm">Cargando proyecto...</p>
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <p className="text-slate-400 text-sm">Proyecto no encontrado.</p>
        <Link
          href="/dashboard/proyectos"
          className="text-xs text-slate-500 underline underline-offset-4 hover:text-white transition-colors"
        >
          Volver a proyectos
        </Link>
      </div>
    );
  }

  const statusCls =
    PROJECT_STATUS_STYLES[project.project_status as ProjectStatus] ??
    PROJECT_STATUS_STYLES.planning;

  // Derive priority / nextStep from the queue (source of truth for Estado operativo)
  const queueActive   = project.next_steps.find(i => i.status === 'active') ?? null
  const queueNextStep = project.next_steps
    .filter(i => i.status === 'queued')
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))[0] ?? null

  // ── Render ──

  return (
    <div className="max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">
            Panel
          </p>
          <h1 className="text-2xl font-bold text-white leading-tight">
            <Link
              href="/dashboard/proyectos"
              className="text-slate-500 font-normal hover:text-slate-300 transition-colors duration-150"
            >
              Proyectos
            </Link>
            <span className="text-slate-700 mx-2 font-light select-none">/</span>
            {project.name}
          </h1>
          {project.clients && (
            <p className="mt-1 text-sm text-slate-500">
              {project.clients.business_name}
            </p>
          )}
        </div>
        <div className="shrink-0 pt-1">
          <ProjectResourcesCard
            compact
            projectId={project.id}
            initialResources={project.resources}
          />
        </div>
      </div>

      {/* Estado */}
      <div className="mb-5">
        <select
          value={project.project_status}
          onChange={(e) => handleStatusChange(e.target.value)}
          disabled={savingStatus}
          className={`border rounded-full text-xs font-semibold px-3 py-1 outline-none
                      cursor-pointer appearance-none transition-all duration-150 disabled:opacity-50
                      ${statusCls}`}
        >
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s} className="bg-[#0d0d17] text-slate-200">
              {PROJECT_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {/* Vistas hermanas */}
      <div className="flex items-center gap-1.5 mb-7">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/15
                           bg-white/[0.08] text-white">
            Proyecto
          </span>
          <Link
            href={`/dashboard/proyectos/${project.id}/diagnostico`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                       transition-all duration-150"
          >
            Diagnóstico
          </Link>
          <Link
            href={`/dashboard/proyectos/${project.id}/ruta`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                       transition-all duration-150"
          >
            Ruta
          </Link>
          <Link
            href={`/dashboard/proyectos/${project.id}/ofertas`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                       transition-all duration-150"
          >
            Ofertas
          </Link>
      </div>

      {/* Bloque operativo superior */}
      <OperativePanel
        priority={queueActive?.title ?? null}
        nextStep={queueNextStep?.title ?? null}
        bottleneck={diagnostic?.main_bottleneck}
        projectId={project.id}
        onSave={handleOperativePanelSave}
      />

      {/* Cuerpo principal — dos columnas en desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* ── Columna izquierda: operativo ── */}
        <div className="flex flex-col gap-5">
          <ProjectOperativeCard
            projectId={project.id}
            current_phase={project.current_phase}
            current_task={project.current_task}
            progress={project.progress}
            notes={project.notes}
            onNotesChange={handleNotesChange}
          />

          {/* Diagnóstico — contexto estratégico compacto */}
          <DiagnosticSummaryCard
            diagnostic={diagnostic}
            projectId={project.id}
          />

          {/* Fechas */}
          <DatesCard
            projectId={project.id}
            start_date={project.start_date}
            due_date={project.due_date}
            results_date={project.results_date}
            onSave={handleDatesSave}
          />

          {/* Oferta */}
          <OfferCard
            projectId={project.id}
            offer_type={project.offer_type}
            offer_plan={project.offer_plan}
            contracted_phase={project.contracted_phase}
            offer_price={project.offer_price}
            external_costs={project.external_costs}
            onSave={handleOfferSave}
          />
        </div>

        {/* ── Columna derecha: operativo y entregables ── */}
        <div className="flex flex-col gap-5">
          {/* Checklist operativo */}
          <ProjectChecklistCard
            projectId={project.id}
            initialItems={project.checklist}
          />

          {/* Entregables */}
          <ProjectDeliverablesCard
            projectId={project.id}
            initialDeliverables={project.deliverables}
          />

          {/* Activos pendientes  */}
          <ProjectClientAssetsCard
            projectId={project.id}
            initialAssets={project.client_assets}
          />
        </div>
      </div>
    </div>
  );
}
