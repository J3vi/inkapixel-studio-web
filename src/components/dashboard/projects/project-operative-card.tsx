'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

// ── Constants ────────────────────────────────────────────────────────────────

const PHASES = [
  'Diagnóstico',
  'Recolección de activos',
  'Estrategia y estructura',
  'Implementación',
  'Revisión y ajustes',
  'Seguimiento y optimización',
]

// ── Types ────────────────────────────────────────────────────────────────────

type Fields = {
  current_phase: string | null
  current_task:  string | null
  next_step:     string | null
  progress:      number
}

type Props = Fields & {
  projectId:   string
  description: string | null
}

// ── Internal helpers ─────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
      {children}
    </p>
  )
}

function ProgressBar({ value }: { value: number }) {
  const done = value === 100
  return (
    <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{
          width: `${value}%`,
          background: done ? 'rgb(167 139 250 / 0.65)' : 'rgb(148 163 184 / 0.35)',
        }}
      />
    </div>
  )
}

function PhaseBadge({ phase }: { phase: string | null }) {
  if (!phase) return <span className="text-slate-600 text-sm">—</span>
  const idx = PHASES.indexOf(phase)
  return (
    <div className="flex items-center gap-2.5">
      <span className="shrink-0 h-2 w-2 rounded-full bg-sky-400/60" />
      <div>
        {idx >= 0 && (
          <span className="text-[10px] text-slate-600 mr-1.5">
            {idx + 1} / {PHASES.length}
          </span>
        )}
        <span className="text-sm text-slate-200">{phase}</span>
      </div>
    </div>
  )
}

// ── Component ────────────────────────────────────────────────────────────────

export default function ProjectOperativeCard({
  projectId,
  description,
  current_phase: initialPhase,
  current_task:  initialTask,
  next_step:     initialNext,
  progress:      initialProgress,
}: Props) {
  const [fields,  setFields]  = useState<Fields>({
    current_phase: initialPhase,
    current_task:  initialTask,
    next_step:     initialNext,
    progress:      initialProgress,
  })
  const [draft,   setDraft]   = useState<Fields>({ ...fields })
  const [editing, setEditing] = useState(false)
  const [saving,  setSaving]  = useState(false)
  const [saveErr, setSaveErr] = useState(false)

  function handleEdit() {
    setDraft({ ...fields })
    setSaveErr(false)
    setEditing(true)
  }

  function handleCancel() {
    setEditing(false)
    setSaveErr(false)
  }

  async function handleSave() {
    setSaving(true)
    setSaveErr(false)
    const payload: Fields = {
      current_phase: draft.current_phase || null,
      current_task:  draft.current_task?.trim()  || null,
      next_step:     draft.next_step?.trim()     || null,
      progress:      Math.min(100, Math.max(0, Math.round(Number(draft.progress)))),
    }
    const { error } = await supabase
      .from('projects')
      .update(payload)
      .eq('id', projectId)
    setSaving(false)
    if (error) { setSaveErr(true); return }
    setFields(payload)
    setEditing(false)
  }

  const { current_phase, current_task, next_step, progress } = fields
  const clampedDraftProgress = Math.min(100, Math.max(0, Number(draft.progress) || 0))

  // ── READ MODE ─────────────────────────────────────────────────────────────

  if (!editing) {
    return (
      <>
        {/* Fase actual */}
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 grid gap-3">
          <div className="flex items-center justify-between">
            <SectionLabel>Fase actual</SectionLabel>
            <button
              onClick={handleEdit}
              className="text-[10px] text-slate-600 hover:text-slate-300 transition-colors"
            >
              Editar
            </button>
          </div>
          <PhaseBadge phase={current_phase} />

          {current_phase && (
            <div className="mt-1">
              <div className="flex gap-1 items-center">
                {PHASES.map((ph, i) => {
                  const idx    = PHASES.indexOf(current_phase)
                  const done   = i < idx
                  const active = i === idx
                  return (
                    <div
                      key={ph}
                      className={`flex-1 h-0.5 rounded-full transition-colors
                                  ${active  ? 'bg-sky-400/60'
                                  : done    ? 'bg-white/20'
                                  :           'bg-white/[0.06]'}`}
                      title={ph}
                    />
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Qué se está haciendo */}
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 grid gap-3">
          <div className="grid gap-1.5">
            <SectionLabel>Qué se está haciendo</SectionLabel>
            <div>
              {current_task
                ? <p className="text-sm text-slate-200 leading-relaxed">{current_task}</p>
                : <p className="text-sm text-slate-600">—</p>
              }
            </div>
          </div>

          {next_step && (
            <>
              <div className="h-px bg-white/[0.05]" />
              <div className="grid gap-1.5">
                <SectionLabel>Siguiente paso</SectionLabel>
                <p className="text-sm text-slate-300 leading-relaxed">{next_step}</p>
              </div>
            </>
          )}
        </div>

        {/* Progreso */}
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 grid gap-3">
          <div className="flex items-center justify-between">
            <SectionLabel>Progreso</SectionLabel>
            <span className="text-sm font-semibold text-slate-200">{progress}%</span>
          </div>
          <ProgressBar value={progress} />
          {description && (
            <p className="text-xs text-slate-500 leading-relaxed mt-1">{description}</p>
          )}
        </div>
      </>
    )
  }

  // ── EDIT MODE ─────────────────────────────────────────────────────────────

  return (
    <div className="rounded-2xl border border-white/[0.10] bg-white/[0.02] px-5 py-5 grid gap-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <SectionLabel>Editar — operativo</SectionLabel>
        {saveErr && (
          <span className="text-[10px] text-red-400">Error al guardar</span>
        )}
      </div>

      {/* Fase */}
      <div className="grid gap-1.5">
        <SectionLabel>Fase actual</SectionLabel>
        <select
          value={draft.current_phase ?? ''}
          onChange={e => setDraft(d => ({ ...d, current_phase: e.target.value || null }))}
          className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06]
                     px-3 py-2 text-sm text-white outline-none
                     focus:border-slate-400 transition-colors"
        >
          <option value="" className="bg-[#0d0d17] text-slate-400">Sin fase</option>
          {PHASES.map((ph, i) => (
            <option key={ph} value={ph} className="bg-[#0d0d17] text-slate-200">
              {i + 1}. {ph}
            </option>
          ))}
        </select>
      </div>

      {/* Qué se está haciendo */}
      <div className="grid gap-1.5">
        <SectionLabel>Qué se está haciendo</SectionLabel>
        <textarea
          value={draft.current_task ?? ''}
          onChange={e => setDraft(d => ({ ...d, current_task: e.target.value }))}
          rows={3}
          placeholder="Describe la tarea actual..."
          className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06]
                     px-3 py-2.5 text-sm text-white placeholder:text-slate-600
                     leading-relaxed resize-none outline-none
                     focus:border-slate-400 transition-colors"
        />
      </div>

      {/* Siguiente paso */}
      <div className="grid gap-1.5">
        <SectionLabel>Siguiente paso</SectionLabel>
        <textarea
          value={draft.next_step ?? ''}
          onChange={e => setDraft(d => ({ ...d, next_step: e.target.value }))}
          rows={2}
          placeholder="¿Qué sigue?"
          className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06]
                     px-3 py-2.5 text-sm text-white placeholder:text-slate-600
                     leading-relaxed resize-none outline-none
                     focus:border-slate-400 transition-colors"
        />
      </div>

      {/* Progreso */}
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          <SectionLabel>Progreso</SectionLabel>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={0}
              max={100}
              value={draft.progress}
              onChange={e => setDraft(d => ({ ...d, progress: Number(e.target.value) }))}
              className="w-14 rounded-lg border border-white/[0.12] bg-white/[0.06]
                         px-2 py-1 text-sm text-white text-right tabular-nums outline-none
                         focus:border-slate-400 transition-colors"
            />
            <span className="text-sm text-slate-500">%</span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={clampedDraftProgress}
          onChange={e => setDraft(d => ({ ...d, progress: Number(e.target.value) }))}
          className="w-full accent-sky-400"
        />
        <ProgressBar value={clampedDraftProgress} />
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-2 justify-end pt-1 border-t border-white/[0.05]">
        <button
          onClick={handleCancel}
          className="px-3 py-1.5 rounded-lg text-xs text-slate-500
                     hover:text-slate-300 transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors
                      ${saving
                        ? 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                        : 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                      }`}
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>

    </div>
  )
}
