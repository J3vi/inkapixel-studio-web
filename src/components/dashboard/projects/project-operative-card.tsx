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
  progress:      number
  notes:         string | null
  next_step?:    string | null
}

type Props = Fields & {
  projectId:      string
  onNotesChange?: (notes: string | null) => void
  restrictedMode?: boolean
}

// ── Internal helpers ─────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">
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
  if (!phase) return <span className="text-slate-500 text-sm">—</span>
  const idx = PHASES.indexOf(phase)
  return (
    <div className="flex items-center gap-2.5">
      <span className="shrink-0 h-2 w-2 rounded-full bg-sky-400/60" />
      <div>
        {idx >= 0 && (
          <span className="text-[10px] text-slate-500 mr-1.5">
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
  current_phase:  initialPhase,
  current_task:   initialTask,
  progress:       initialProgress,
  notes:          initialNotes,
  next_step:      initialNextStep,
  onNotesChange,
  restrictedMode = false,
}: Props) {
  const [fields, setFields] = useState<Fields>({
    current_phase: initialPhase,
    current_task:  initialTask,
    progress:      initialProgress,
    notes:         initialNotes,
    next_step:     initialNextStep,
  })

  // ── Fase ───────────────────────────────────────────────────────────────────
  const [editingPhase,   setEditingPhase]   = useState(false)
  const [draftPhase,     setDraftPhase]     = useState<string | null>(null)
  const [savingPhase,    setSavingPhase]    = useState(false)
  const [saveErrPhase,   setSaveErrPhase]   = useState(false)

  function handleEditPhase() {
    setDraftPhase(fields.current_phase)
    setSaveErrPhase(false)
    setEditingPhase(true)
  }
  function handleCancelPhase() {
    setEditingPhase(false)
    setSaveErrPhase(false)
  }
  async function handleSavePhase() {
    setSavingPhase(true)
    setSaveErrPhase(false)
    const value = draftPhase || null
    const { error } = await supabase.from('projects').update({ current_phase: value }).eq('id', projectId)
    setSavingPhase(false)
    if (error) { setSaveErrPhase(true); return }
    setFields(f => ({ ...f, current_phase: value }))
    setEditingPhase(false)
  }

  // ── Tarea ──────────────────────────────────────────────────────────────────
  const [editingTask,    setEditingTask]    = useState(false)
  const [draftTask,      setDraftTask]      = useState<string>('')
  const [savingTask,     setSavingTask]     = useState(false)
  const [saveErrTask,    setSaveErrTask]    = useState(false)

  function handleEditTask() {
    setDraftTask(fields.current_task ?? '')
    setSaveErrTask(false)
    setEditingTask(true)
  }
  function handleCancelTask() {
    setEditingTask(false)
    setSaveErrTask(false)
  }
  async function handleSaveTask() {
    setSavingTask(true)
    setSaveErrTask(false)
    const value = draftTask.trim() || null
    const { error } = await supabase.from('projects').update({ current_task: value }).eq('id', projectId)
    setSavingTask(false)
    if (error) { setSaveErrTask(true); return }
    setFields(f => ({ ...f, current_task: value }))
    setEditingTask(false)
  }

  // ── Progreso ───────────────────────────────────────────────────────────────
  const [editingProgress,  setEditingProgress]  = useState(false)
  const [draftProgress,    setDraftProgress]    = useState(0)
  const [savingProgress,   setSavingProgress]   = useState(false)
  const [saveErrProgress,  setSaveErrProgress]  = useState(false)

  function handleEditProgress() {
    setDraftProgress(fields.progress)
    setSaveErrProgress(false)
    setEditingProgress(true)
  }
  function handleCancelProgress() {
    setEditingProgress(false)
    setSaveErrProgress(false)
  }
  async function handleSaveProgress() {
    setSavingProgress(true)
    setSaveErrProgress(false)
    const value = Math.min(100, Math.max(0, Math.round(Number(draftProgress))))
    const { error } = await supabase.from('projects').update({ progress: value }).eq('id', projectId)
    setSavingProgress(false)
    if (error) { setSaveErrProgress(true); return }
    setFields(f => ({ ...f, progress: value }))
    setEditingProgress(false)
  }

  // ── Nota interna ───────────────────────────────────────────────────────────
  const [editingNotes,   setEditingNotes]   = useState(false)
  const [draftNotes,     setDraftNotes]     = useState<string>('')
  const [savingNotes,    setSavingNotes]    = useState(false)
  const [saveErrNotes,   setSaveErrNotes]   = useState(false)

  function handleEditNotes() {
    setDraftNotes(fields.notes ?? '')
    setSaveErrNotes(false)
    setEditingNotes(true)
  }
  function handleCancelNotes() {
    setEditingNotes(false)
    setSaveErrNotes(false)
  }
  async function handleSaveNotes() {
    setSavingNotes(true)
    setSaveErrNotes(false)
    const value = draftNotes.trim() || null
    const { error } = await supabase.from('projects').update({ notes: value }).eq('id', projectId)
    setSavingNotes(false)
    if (error) { setSaveErrNotes(true); return }
    setFields(f => ({ ...f, notes: value }))
    onNotesChange?.(value)
    setEditingNotes(false)
  }

  // ── Siguiente paso ─────────────────────────────────────────────────────────
  const [editingNextStep,  setEditingNextStep]  = useState(false)
  const [draftNextStep,    setDraftNextStep]    = useState<string>('')
  const [savingNextStep,   setSavingNextStep]   = useState(false)
  const [saveErrNextStep,  setSaveErrNextStep]  = useState(false)

  function handleEditNextStep() {
    setDraftNextStep(fields.next_step ?? '')
    setSaveErrNextStep(false)
    setEditingNextStep(true)
  }
  function handleCancelNextStep() {
    setEditingNextStep(false)
    setSaveErrNextStep(false)
  }
  async function handleSaveNextStep() {
    setSavingNextStep(true)
    setSaveErrNextStep(false)
    const value = draftNextStep.trim() || null
    const { error } = await supabase.from('projects').update({ next_step: value }).eq('id', projectId)
    setSavingNextStep(false)
    if (error) { setSaveErrNextStep(true); return }
    setFields(f => ({ ...f, next_step: value }))
    setEditingNextStep(false)
  }

  const clampedDraftProgress = Math.min(100, Math.max(0, Number(draftProgress) || 0))

  // ── Render ─────────────────────────────────────────────────────────────────

  // En modo restringido (partner): una sola card unificada con secciones internas
  if (restrictedMode) {
    const phaseIdx = fields.current_phase ? PHASES.indexOf(fields.current_phase) : -1
    return (
      <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] overflow-hidden">

        {/* Fase + progreso */}
        <div className="px-5 pt-5 pb-4">
          <div className="flex items-center justify-between mb-3">
            <SectionLabel>Estado del proyecto</SectionLabel>
            <span className="text-xs font-semibold text-slate-300 tabular-nums">{fields.progress}%</span>
          </div>
          <ProgressBar value={fields.progress} />
          {fields.current_phase && (
            <>
              <div className="mt-3 flex items-center gap-2.5">
                <span className="shrink-0 h-1.5 w-1.5 rounded-full bg-sky-400/60" />
                <p className="text-sm text-slate-200">
                  {phaseIdx >= 0 && (
                    <span className="text-slate-500 mr-1.5 text-[11px]">
                      {phaseIdx + 1}/{PHASES.length}
                    </span>
                  )}
                  {fields.current_phase}
                </p>
              </div>
              <div className="mt-2.5 flex gap-1 items-center">
                {PHASES.map((ph, i) => (
                  <div
                    key={ph}
                    title={ph}
                    className={`flex-1 h-0.5 rounded-full transition-colors
                      ${i === phaseIdx ? 'bg-sky-400/60' : i < phaseIdx ? 'bg-white/20' : 'bg-white/[0.08]'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Qué se está haciendo */}
        <div className="border-t border-white/[0.06] px-5 py-4 grid gap-2">
          <div className="flex items-center justify-between">
            <SectionLabel>Qué se está haciendo</SectionLabel>
            {!editingTask ? (
              <button onClick={handleEditTask} className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors">
                Editar
              </button>
            ) : saveErrTask ? (
              <span className="text-[10px] text-red-400">Error al guardar</span>
            ) : null}
          </div>
          {!editingTask ? (
            fields.current_task
              ? <p className="text-sm text-slate-200 leading-relaxed">{fields.current_task}</p>
              : <p className="text-sm text-slate-500">—</p>
          ) : (
            <div className="grid gap-2">
              <textarea
                autoFocus
                value={draftTask}
                onChange={e => setDraftTask(e.target.value)}
                rows={3}
                placeholder="Describe la tarea actual..."
                className="w-full rounded-xl border border-white/[0.15] bg-white/[0.06]
                           px-3 py-2.5 text-sm text-white placeholder:text-slate-500
                           leading-relaxed resize-none outline-none
                           focus:border-slate-400 transition-colors"
              />
              <div className="flex items-center gap-2 justify-end">
                <button onClick={handleCancelTask} className="px-2.5 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors">
                  Cancelar
                </button>
                <button
                  onClick={handleSaveTask}
                  disabled={savingTask}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors
                    ${savingTask ? 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                                : 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'}`}
                >
                  {savingTask ? '…' : 'Guardar'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Siguiente paso */}
        {fields.next_step !== undefined && (
          <div className="border-t border-white/[0.06] px-5 py-4 grid gap-2">
            <div className="flex items-center justify-between">
              <SectionLabel>Siguiente paso</SectionLabel>
              {!editingNextStep ? (
                <button onClick={handleEditNextStep} className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors">
                  Editar
                </button>
              ) : saveErrNextStep ? (
                <span className="text-[10px] text-red-400">Error al guardar</span>
              ) : null}
            </div>
            {!editingNextStep ? (
              fields.next_step
                ? <p className="text-sm text-slate-200 leading-relaxed">{fields.next_step}</p>
                : <p className="text-sm text-slate-500">—</p>
            ) : (
              <div className="grid gap-2">
                <textarea
                  autoFocus
                  value={draftNextStep}
                  onChange={e => setDraftNextStep(e.target.value)}
                  rows={3}
                  placeholder="Describe el siguiente paso..."
                  className="w-full rounded-xl border border-white/[0.15] bg-white/[0.06]
                             px-3 py-2.5 text-sm text-white placeholder:text-slate-500
                             leading-relaxed resize-none outline-none
                             focus:border-slate-400 transition-colors"
                />
                <div className="flex items-center gap-2 justify-end">
                  <button onClick={handleCancelNextStep} className="px-2.5 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors">
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveNextStep}
                    disabled={savingNextStep}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors
                      ${savingNextStep ? 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                                      : 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'}`}
                  >
                    {savingNextStep ? '…' : 'Guardar'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    )
  }

  // Modo admin: cards separadas (comportamiento original)
  return (
    <>
      {/* ── Fase actual ── */}
      <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">
        <div className="flex items-center justify-between">
          <SectionLabel>Fase actual</SectionLabel>
          {!editingPhase ? (
            <button
              onClick={handleEditPhase}
              className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
            >
              Editar
            </button>
          ) : saveErrPhase ? (
            <span className="text-[10px] text-red-400">Error al guardar</span>
          ) : null}
        </div>

        {!editingPhase ? (
          <>
            <PhaseBadge phase={fields.current_phase} />
            {fields.current_phase && (
              <div className="mt-1">
                <div className="flex gap-1 items-center">
                  {PHASES.map((ph, i) => {
                    const idx    = PHASES.indexOf(fields.current_phase!)
                    const done   = i < idx
                    const active = i === idx
                    return (
                      <div
                        key={ph}
                        className={`flex-1 h-0.5 rounded-full transition-colors
                                    ${active  ? 'bg-sky-400/60'
                                    : done    ? 'bg-white/20'
                                    :           'bg-white/[0.08]'}`}
                        title={ph}
                      />
                    )
                  })}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="grid gap-2">
            <select
              autoFocus
              value={draftPhase ?? ''}
              onChange={e => setDraftPhase(e.target.value || null)}
              className="w-full rounded-xl border border-white/[0.15] bg-white/[0.06]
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
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={handleCancelPhase}
                className="px-2.5 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSavePhase}
                disabled={savingPhase}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors
                            ${savingPhase
                              ? 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                              : 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                            }`}
              >
                {savingPhase ? '…' : 'Guardar'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Qué se está haciendo ── */}
      <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">
        <div className="flex items-center justify-between">
          <SectionLabel>Qué se está haciendo</SectionLabel>
          {!editingTask ? (
            <button
              onClick={handleEditTask}
              className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
            >
              Editar
            </button>
          ) : saveErrTask ? (
            <span className="text-[10px] text-red-400">Error al guardar</span>
          ) : null}
        </div>

        {!editingTask ? (
          fields.current_task
            ? <p className="text-sm text-slate-200 leading-relaxed">{fields.current_task}</p>
            : <p className="text-sm text-slate-500">—</p>
        ) : (
          <div className="grid gap-2">
            <textarea
              autoFocus
              value={draftTask}
              onChange={e => setDraftTask(e.target.value)}
              rows={3}
              placeholder="Describe la tarea actual..."
              className="w-full rounded-xl border border-white/[0.15] bg-white/[0.06]
                         px-3 py-2.5 text-sm text-white placeholder:text-slate-500
                         leading-relaxed resize-none outline-none
                         focus:border-slate-400 transition-colors"
            />
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={handleCancelTask}
                className="px-2.5 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveTask}
                disabled={savingTask}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors
                            ${savingTask
                              ? 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                              : 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                            }`}
              >
                {savingTask ? '…' : 'Guardar'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Siguiente paso (solo cuando se pasa next_step) ── */}
      {fields.next_step !== undefined && (
        <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">
          <div className="flex items-center justify-between">
            <SectionLabel>Siguiente paso</SectionLabel>
            {!editingNextStep ? (
              <button
                onClick={handleEditNextStep}
                className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
              >
                Editar
              </button>
            ) : saveErrNextStep ? (
              <span className="text-[10px] text-red-400">Error al guardar</span>
            ) : null}
          </div>

          {!editingNextStep ? (
            fields.next_step
              ? <p className="text-sm text-slate-200 leading-relaxed">{fields.next_step}</p>
              : <p className="text-sm text-slate-500">—</p>
          ) : (
            <div className="grid gap-2">
              <textarea
                autoFocus
                value={draftNextStep}
                onChange={e => setDraftNextStep(e.target.value)}
                rows={3}
                placeholder="Describe el siguiente paso..."
                className="w-full rounded-xl border border-white/[0.15] bg-white/[0.06]
                           px-3 py-2.5 text-sm text-white placeholder:text-slate-500
                           leading-relaxed resize-none outline-none
                           focus:border-slate-400 transition-colors"
              />
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={handleCancelNextStep}
                  className="px-2.5 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveNextStep}
                  disabled={savingNextStep}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors
                              ${savingNextStep
                                ? 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                                : 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                              }`}
                >
                  {savingNextStep ? '…' : 'Guardar'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Progreso ── */}
      <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">
        <div className="flex items-center justify-between">
          <SectionLabel>Progreso</SectionLabel>
          {!editingProgress ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-200">{fields.progress}%</span>
              <button
                onClick={handleEditProgress}
                className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
              >
                Editar
              </button>
            </div>
          ) : saveErrProgress ? (
            <span className="text-[10px] text-red-400">Error al guardar</span>
          ) : (
            <span className="text-sm font-semibold text-slate-200">{clampedDraftProgress}%</span>
          )}
        </div>

        {!editingProgress ? (
          <ProgressBar value={fields.progress} />
        ) : (
          <div className="grid gap-2">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={clampedDraftProgress}
              onChange={e => setDraftProgress(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
            <ProgressBar value={clampedDraftProgress} />
            <div className="flex items-center gap-2 justify-end">
              <input
                type="number"
                min={0}
                max={100}
                value={draftProgress}
                onChange={e => setDraftProgress(Number(e.target.value))}
                className="w-14 rounded-lg border border-white/[0.15] bg-white/[0.06]
                           px-2 py-1 text-sm text-white text-right tabular-nums outline-none
                           focus:border-slate-400 transition-colors"
              />
              <span className="text-sm text-slate-500">%</span>
              <button
                onClick={handleCancelProgress}
                className="px-2.5 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveProgress}
                disabled={savingProgress}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors
                            ${savingProgress
                              ? 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                              : 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                            }`}
              >
                {savingProgress ? '…' : 'Guardar'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Nota interna ── */}
      <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">
        <div className="flex items-center justify-between">
          <SectionLabel>Nota interna</SectionLabel>
          {!editingNotes ? (
            <button
              onClick={handleEditNotes}
              className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
            >
              Editar
            </button>
          ) : saveErrNotes ? (
            <span className="text-[10px] text-red-400">Error al guardar</span>
          ) : null}
        </div>

        {!editingNotes ? (
          fields.notes
            ? <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{fields.notes}</p>
            : <p className="text-sm text-slate-500 italic">Sin notas.</p>
        ) : (
          <div className="grid gap-2">
            <textarea
              autoFocus
              value={draftNotes}
              onChange={e => setDraftNotes(e.target.value)}
              rows={3}
              placeholder="Notas internas del proyecto..."
              className="w-full rounded-xl border border-white/[0.15] bg-white/[0.06]
                         px-3 py-2.5 text-sm text-white placeholder:text-slate-500
                         leading-relaxed resize-none outline-none
                         focus:border-slate-400 transition-colors"
            />
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={handleCancelNotes}
                className="px-2.5 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveNotes}
                disabled={savingNotes}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors
                            ${savingNotes
                              ? 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                              : 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                            }`}
              >
                {savingNotes ? '…' : 'Guardar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
