'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

// ── Types ─────────────────────────────────────────────────────────────────────

export type NextStep = {
  id:           string
  title:        string
  status:       'queued' | 'active' | 'completed'
  sort_order:   number
  completed_at: string | null
  created_at:   string
}

type Props = {
  projectId:      string
  initialItems:   NextStep[]
  restrictedMode?: boolean
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatShortDate(iso: string | null) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">
      {children}
    </p>
  )
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function ProjectNextStepsCard({ projectId, initialItems, restrictedMode = false }: Props) {
  const [items,    setItems]    = useState<NextStep[]>(initialItems)
  const [expanded, setExpanded] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [adding,   setAdding]   = useState(false)
  const [completing, setCompleting] = useState(false)

  const [editingId,  setEditingId]  = useState<string | null>(null)
  const [editTitle,  setEditTitle]  = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // ── Derived ──────────────────────────────────────────────────────────────

  const active    = items.find(i => i.status === 'active') ?? null
  const queued    = items
    .filter(i => i.status === 'queued')
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
  const completed = items
    .filter(i => i.status === 'completed')
    .sort((a, b) => (b.completed_at ?? b.created_at).localeCompare(a.completed_at ?? a.created_at))

  const nextStep  = queued[0] ?? null
  const futureQueue = queued.slice(1)
  const hasMore   = futureQueue.length > 0 || completed.length > 0

  // ── Complete active step → promote next queued ────────────────────────────

  async function handleComplete() {
    if (!active || completing) return
    setCompleting(true)

    const now = new Date().toISOString()
    const promotedId = nextStep?.id ?? null

    const ops = [
      supabase
        .from('project_next_steps')
        .update({ status: 'completed', completed_at: now })
        .eq('id', active.id),
    ]
    if (promotedId) {
      ops.push(
        supabase
          .from('project_next_steps')
          .update({ status: 'active' })
          .eq('id', promotedId)
      )
    }

    await Promise.all(ops)
    setCompleting(false)

    setItems(prev =>
      prev.map(i => {
        if (i.id === active.id)    return { ...i, status: 'completed', completed_at: now }
        if (i.id === promotedId)   return { ...i, status: 'active' }
        return i
      })
    )
  }

  // ── Add new step ──────────────────────────────────────────────────────────

  async function handleAdd() {
    const title = newTitle.trim()
    if (!title || adding) return
    setAdding(true)

    const maxOrder = queued.length > 0
      ? Math.max(...queued.map(i => i.sort_order))
      : (active ? active.sort_order : -1)

    // If no active item exists, this becomes the active one
    const noActive = !active
    const newStatus: NextStep['status'] = noActive ? 'active' : 'queued'

    const { data, error } = await supabase
      .from('project_next_steps')
      .insert({
        project_id: projectId,
        title,
        status:     newStatus,
        sort_order: maxOrder + 1,
      })
      .select('id, title, status, sort_order, completed_at, created_at')
      .single()

    setAdding(false)
    if (error || !data) return
    setItems(prev => [...prev, data as NextStep])
    setNewTitle('')
  }

  // ── Reorder queued items ──────────────────────────────────────────────────

  async function handleMove(item: NextStep, direction: 'up' | 'down') {
    const idx = queued.findIndex(i => i.id === item.id)
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= queued.length) return

    const a = queued[idx]
    const b = queued[swapIdx]
    const orderA = b.sort_order
    const orderB = a.sort_order

    setItems(prev =>
      prev.map(i => {
        if (i.id === a.id) return { ...i, sort_order: orderA }
        if (i.id === b.id) return { ...i, sort_order: orderB }
        return i
      })
    )

    await Promise.all([
      supabase.from('project_next_steps').update({ sort_order: orderA }).eq('id', a.id),
      supabase.from('project_next_steps').update({ sort_order: orderB }).eq('id', b.id),
    ])
  }

  // ── Edit step title ───────────────────────────────────────────────────────

  function handleEditStart(item: NextStep) {
    setEditingId(item.id)
    setEditTitle(item.title)
  }
  function handleEditCancel() {
    setEditingId(null)
    setEditTitle('')
  }
  async function handleEditSave(itemId: string) {
    const title = editTitle.trim()
    if (!title || savingEdit) return
    setSavingEdit(true)
    await supabase.from('project_next_steps').update({ title }).eq('id', itemId)
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, title } : i))
    setSavingEdit(false)
    setEditingId(null)
    setEditTitle('')
  }

  // ── Delete step ───────────────────────────────────────────────────────────

  async function handleDelete(item: NextStep) {
    if (deletingId) return
    setDeletingId(item.id)
    const ops: Promise<unknown>[] = [
      supabase.from('project_next_steps').delete().eq('id', item.id) as unknown as Promise<unknown>,
    ]
    if (item.status === 'active' && nextStep) {
      ops.push(
        supabase.from('project_next_steps').update({ status: 'active' }).eq('id', nextStep.id) as unknown as Promise<unknown>
      )
    }
    await Promise.all(ops)
    setItems(prev => {
      const remaining = prev.filter(i => i.id !== item.id)
      if (item.status === 'active' && nextStep) {
        return remaining.map(i => i.id === nextStep.id ? { ...i, status: 'active' as const } : i)
      }
      return remaining
    })
    setDeletingId(null)
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-4">

      {/* Header */}
      <SectionLabel>Ruta de próximos pasos</SectionLabel>

      {/* ── Prioridad actual ── */}
      <div className="grid gap-1.5">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
          Prioridad actual
        </p>

        {active ? (
          editingId === active.id ? (
            <div className="flex items-center gap-2">
              <span className="shrink-0 h-2 w-2 rounded-full bg-sky-400/70" />
              <input
                autoFocus
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleEditSave(active.id); if (e.key === 'Escape') handleEditCancel() }}
                className="flex-1 min-w-0 rounded-lg border border-white/[0.15] bg-white/[0.06]
                           px-2.5 py-1 text-sm text-white outline-none focus:border-slate-400 transition-colors"
              />
              <button onClick={() => handleEditSave(active.id)} disabled={savingEdit || !editTitle.trim()}
                className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg border border-white/10
                           bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] disabled:opacity-40 transition-colors">
                {savingEdit ? '…' : 'Guardar'}
              </button>
              <button onClick={handleEditCancel}
                className="shrink-0 text-xs text-slate-500 hover:text-slate-300 transition-colors px-1">
                Cancelar
              </button>
            </div>
          ) : (
            <div className="group flex items-start gap-3">
              <span className="shrink-0 mt-[3px] h-2 w-2 rounded-full bg-sky-400/70" />
              <span className="flex-1 min-w-0 text-sm text-slate-200 leading-snug break-words">
                {active.title}
              </span>
              {!restrictedMode && (
                <>
                  <div className="shrink-0 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEditStart(active)} aria-label="Editar"
                      className="text-slate-500 hover:text-slate-300 transition-colors p-0.5">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                           strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button onClick={() => handleDelete(active)} disabled={!!deletingId} aria-label="Eliminar"
                      className="text-slate-500 hover:text-red-400 disabled:opacity-40 transition-colors p-0.5">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                           strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                  <button
                    onClick={handleComplete}
                    disabled={completing}
                    title="Marcar como completado y promover el siguiente paso"
                    className={`shrink-0 flex items-center gap-1.5 text-[11px] font-semibold
                                px-2.5 py-1 rounded-lg border transition-colors duration-150
                                ${completing
                                  ? 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                                }`}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {completing ? 'Guardando…' : 'Completar'}
                  </button>
                </>
              )}
            </div>
          )
        ) : (
          <p className="text-sm text-slate-500 pl-3.5">Sin paso activo.</p>
        )}
      </div>

      {/* ── Siguiente paso (primer queued) ── */}
      <div className="grid gap-1.5">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
          Siguiente paso
        </p>

        {nextStep ? (
          editingId === nextStep.id ? (
            <div className="flex items-center gap-2">
              <span className="shrink-0 h-2 w-2 rounded-full bg-white/20" />
              <input
                autoFocus
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleEditSave(nextStep.id); if (e.key === 'Escape') handleEditCancel() }}
                className="flex-1 min-w-0 rounded-lg border border-white/[0.15] bg-white/[0.06]
                           px-2.5 py-1 text-sm text-white outline-none focus:border-slate-400 transition-colors"
              />
              <button onClick={() => handleEditSave(nextStep.id)} disabled={savingEdit || !editTitle.trim()}
                className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg border border-white/10
                           bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] disabled:opacity-40 transition-colors">
                {savingEdit ? '…' : 'Guardar'}
              </button>
              <button onClick={handleEditCancel}
                className="shrink-0 text-xs text-slate-500 hover:text-slate-300 transition-colors px-1">
                Cancelar
              </button>
            </div>
          ) : (
            <div className="group flex items-start gap-3">
              <span className="shrink-0 mt-[3px] h-2 w-2 rounded-full bg-white/20" />
              <span className="flex-1 min-w-0 text-sm text-slate-400 leading-snug break-words">
                {nextStep.title}
              </span>
              {!restrictedMode && (
                <div className="shrink-0 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditStart(nextStep)} aria-label="Editar"
                    className="text-slate-500 hover:text-slate-300 transition-colors p-0.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                  <button onClick={() => handleDelete(nextStep)} disabled={!!deletingId} aria-label="Eliminar"
                    className="text-slate-500 hover:text-red-400 disabled:opacity-40 transition-colors p-0.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          )
        ) : (
          <p className="text-sm text-slate-500 pl-3.5">Cola vacía.</p>
        )}
      </div>

      {/* ── Ver más ── */}
      {hasMore && (
        <button
          onClick={() => setExpanded(v => !v)}
          className="self-start flex items-center gap-1.5 text-xs text-slate-500
                     hover:text-slate-300 transition-colors duration-150"
        >
          <svg
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
          {expanded ? 'Ver menos' : 'Ver más'}
        </button>
      )}

      {/* ── Cola futura + historial (expandido) ── */}
      {expanded && (
        <div className="grid gap-4 border-t border-white/[0.07] pt-4">

          {/* Cola futura */}
          {futureQueue.length > 0 && (
            <div className="grid gap-1.5">
              <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
                Cola futura
              </p>
              <div className="grid gap-1">
                {futureQueue.map((item, idx) => (
                  <div key={item.id} className="group flex items-start gap-2.5 py-0.5">
                    <span className="shrink-0 mt-[5px] h-1.5 w-1.5 rounded-full bg-white/15" />
                    {editingId === item.id ? (
                      <>
                        <input
                          autoFocus
                          value={editTitle}
                          onChange={e => setEditTitle(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') handleEditSave(item.id); if (e.key === 'Escape') handleEditCancel() }}
                          className="flex-1 min-w-0 rounded-lg border border-white/[0.15] bg-white/[0.06]
                                     px-2.5 py-1 text-sm text-white outline-none focus:border-slate-400 transition-colors"
                        />
                        <button onClick={() => handleEditSave(item.id)} disabled={savingEdit || !editTitle.trim()}
                          className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg border border-white/10
                                     bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] disabled:opacity-40 transition-colors">
                          {savingEdit ? '…' : 'Guardar'}
                        </button>
                        <button onClick={handleEditCancel}
                          className="shrink-0 text-xs text-slate-500 hover:text-slate-300 transition-colors px-1">
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="flex-1 min-w-0 text-sm text-slate-500 leading-snug break-words">
                          {item.title}
                        </span>
                        {!restrictedMode && (
                          <div className="shrink-0 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEditStart(item)} aria-label="Editar"
                              className="text-slate-500 hover:text-slate-300 transition-colors p-0.5">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                            <button onClick={() => handleDelete(item)} disabled={!!deletingId} aria-label="Eliminar"
                              className="text-slate-500 hover:text-red-400 disabled:opacity-40 transition-colors p-0.5">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                   strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleMove(item, 'up')}
                              disabled={idx === 0}
                              aria-label="Mover arriba"
                              className="text-slate-500 hover:text-slate-300 disabled:opacity-20
                                         disabled:cursor-not-allowed transition-colors p-0.5"
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                   strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="18 15 12 9 6 15" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleMove(item, 'down')}
                              disabled={idx === futureQueue.length - 1}
                              aria-label="Mover abajo"
                              className="text-slate-500 hover:text-slate-300 disabled:opacity-20
                                         disabled:cursor-not-allowed transition-colors p-0.5"
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                   strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="6 9 12 15 18 9" />
                              </svg>
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Historial */}
          {completed.length > 0 && (
            <div className="grid gap-1.5">
              <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
                Historial
              </p>
              <div className="grid gap-1">
                {completed.map(item => (
                  <div key={item.id} className="flex items-start gap-2.5 py-0.5">
                    <svg width="11" height="11" viewBox="0 0 9 9" fill="none" stroke="currentColor"
                         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                         className="shrink-0 mt-[3px] text-emerald-500/50">
                      <polyline points="1.5 4.5 3.5 6.5 7.5 2.5" />
                    </svg>
                    <span className="flex-1 min-w-0 text-sm text-slate-600 line-through leading-snug break-words">
                      {item.title}
                    </span>
                    {item.completed_at && (
                      <span className="shrink-0 text-[10px] text-slate-700 tabular-nums">
                        {formatShortDate(item.completed_at)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* ── Agregar nuevo paso ── */}
      {!restrictedMode && (
        <div className="flex items-center gap-2 pt-1 border-t border-white/[0.07]">
          <input
            type="text"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
            placeholder="Nuevo paso…"
            disabled={adding}
            className="flex-1 rounded-lg border border-white/[0.15] bg-white/[0.06]
                       px-3 py-1.5 text-sm text-white placeholder:text-slate-500
                       outline-none focus:border-slate-400 transition-colors disabled:opacity-50"
          />
          <button
            onClick={handleAdd}
            disabled={adding || !newTitle.trim()}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors
                        ${newTitle.trim() && !adding
                          ? 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                          : 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                        }`}
          >
            Agregar
          </button>
        </div>
      )}

    </div>
  )
}
