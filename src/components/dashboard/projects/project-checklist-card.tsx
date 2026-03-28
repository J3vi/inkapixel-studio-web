'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

// ── Types ────────────────────────────────────────────────────────────────────

export type ChecklistItem = {
  id:           string
  title:        string
  is_completed: boolean
  sort_order:   number
  created_at:   string
}

type Props = {
  projectId:    string
  initialItems: ChecklistItem[]
}

// ── Component ────────────────────────────────────────────────────────────────

export default function ProjectChecklistCard({ projectId, initialItems }: Props) {
  const [items, setItems] = useState<ChecklistItem[]>(
    [...initialItems].sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
  )
  const [newTitle,  setNewTitle]  = useState('')
  const [adding,    setAdding]    = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState('')
  const [showDone,  setShowDone]  = useState(false)

  // ── Add ──────────────────────────────────────────────────────────────────

  async function handleAdd() {
    const title = newTitle.trim()
    if (!title) return
    setAdding(true)
    const maxOrder = items.length > 0 ? Math.max(...items.map(i => i.sort_order)) : -1
    const { data, error } = await supabase
      .from('project_checklist_items')
      .insert({ project_id: projectId, title, is_completed: false, sort_order: maxOrder + 1 })
      .select('id, title, is_completed, sort_order, created_at')
      .single()
    setAdding(false)
    if (error || !data) return
    setItems(prev => [...prev, data as ChecklistItem])
    setNewTitle('')
  }

  // ── Toggle ───────────────────────────────────────────────────────────────

  async function handleToggle(item: ChecklistItem) {
    const newVal = !item.is_completed
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, is_completed: newVal } : i))
    const { error } = await supabase
      .from('project_checklist_items')
      .update({ is_completed: newVal })
      .eq('id', item.id)
    if (error) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, is_completed: item.is_completed } : i))
    }
  }

  // ── Edit ─────────────────────────────────────────────────────────────────

  function handleStartEdit(item: ChecklistItem) {
    setEditingId(item.id)
    setEditDraft(item.title)
  }

  function handleCancelEdit() {
    setEditingId(null)
    setEditDraft('')
  }

  async function handleSaveEdit(item: ChecklistItem) {
    const title = editDraft.trim()
    if (!title || title === item.title) {
      handleCancelEdit()
      return
    }
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, title } : i))
    setEditingId(null)
    setEditDraft('')
    await supabase
      .from('project_checklist_items')
      .update({ title })
      .eq('id', item.id)
  }

  // ── Move ─────────────────────────────────────────────────────────────────

  async function handleMove(index: number, direction: 'up' | 'down') {
    const swapIndex = direction === 'up' ? index - 1 : index + 1
    if (swapIndex < 0 || swapIndex >= items.length) return

    const a = items[index]
    const b = items[swapIndex]
    const orderA = b.sort_order
    const orderB = a.sort_order

    setItems(prev => {
      const next = [...prev]
      next[index]     = { ...a, sort_order: orderA }
      next[swapIndex] = { ...b, sort_order: orderB }
      return next.sort((x, y) => x.sort_order - y.sort_order || x.created_at.localeCompare(y.created_at))
    })

    await Promise.all([
      supabase.from('project_checklist_items').update({ sort_order: orderA }).eq('id', a.id),
      supabase.from('project_checklist_items').update({ sort_order: orderB }).eq('id', b.id),
    ])
  }

  // ── Delete ───────────────────────────────────────────────────────────────

  async function handleDelete(id: string) {
    setItems(prev => prev.filter(i => i.id !== id))
    await supabase.from('project_checklist_items').delete().eq('id', id)
  }

  const pending = items.filter(i => !i.is_completed)
  const done    = items.filter(i =>  i.is_completed)

  return (
    <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">

      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">
          Checklist operativo
        </p>
        {items.length > 0 && (
          <span className="text-[10px] text-slate-500 tabular-nums">
            {done.length}/{items.length}
          </span>
        )}
      </div>

      {/* Lista pendientes */}
      {pending.length === 0 && done.length === 0 && (
        <p className="text-sm text-slate-500">Sin tareas registradas.</p>
      )}

      {pending.length > 0 && (
        <div className="grid gap-1">
          {pending.map((item) => {
            const index = items.findIndex(i => i.id === item.id)
            const pi    = pending.indexOf(item)
            return (
            <div key={item.id} className="group">

              {editingId === item.id ? (

                /* ── Modo edición ── */
                <div className="flex items-center gap-2 py-1">
                  <input
                    autoFocus
                    type="text"
                    value={editDraft}
                    onChange={e => setEditDraft(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter')  handleSaveEdit(item)
                      if (e.key === 'Escape') handleCancelEdit()
                    }}
                    className="flex-1 min-w-0 rounded-md border border-white/[0.15] bg-white/[0.06]
                               px-2.5 py-1 text-sm text-white placeholder:text-slate-500
                               outline-none focus:border-slate-400 transition-colors"
                  />
                  {/* Guardar */}
                  <button
                    onClick={() => handleSaveEdit(item)}
                    aria-label="Guardar edición"
                    className="shrink-0 text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </button>
                  {/* Cancelar */}
                  <button
                    onClick={handleCancelEdit}
                    aria-label="Cancelar edición"
                    className="shrink-0 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

              ) : (

                /* ── Modo lectura ── */
                <div className="flex items-start gap-2.5 py-1">

                  {/* Checkbox */}
                  <button
                    onClick={() => handleToggle(item)}
                    className="shrink-0 mt-0.5 h-4 w-4 rounded border border-white/20 hover:border-white/35
                               flex items-center justify-center transition-colors"
                  />

                  {/* Título */}
                  <span className="flex-1 min-w-0 text-sm line-clamp-2 break-words text-slate-200">
                    {item.title}
                  </span>

                  {/* Acciones — aparecen al hover */}
                  <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">

                    {/* Subir */}
                    <button
                      onClick={() => handleMove(index, 'up')}
                      disabled={pi === 0}
                      aria-label="Mover arriba"
                      className="text-slate-500 hover:text-slate-300 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                           strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="18 15 12 9 6 15" />
                      </svg>
                    </button>

                    {/* Bajar */}
                    <button
                      onClick={() => handleMove(index, 'down')}
                      disabled={pi === pending.length - 1}
                      aria-label="Mover abajo"
                      className="text-slate-500 hover:text-slate-300 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                           strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    {/* Editar */}
                    <button
                      onClick={() => handleStartEdit(item)}
                      aria-label="Editar tarea"
                      className="text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                           strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>

                    {/* Eliminar */}
                    <button
                      onClick={() => handleDelete(item.id)}
                      aria-label="Eliminar tarea"
                      className="text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                           strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>

                  </div>

                </div>
              )}

            </div>
            )
          })}
        </div>
      )}

      {/* Agregar nueva tarea */}
      <div className="flex items-center gap-2 pt-1 border-t border-white/[0.07]">
        <input
          type="text"
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
          placeholder="Nueva tarea..."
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

      {/* Historial de completadas */}
      {done.length > 0 && (
        <div className="border-t border-white/[0.05] pt-2 grid gap-2">

          <button
            onClick={() => setShowDone(s => !s)}
            className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase
                       text-slate-600 hover:text-slate-400 transition-colors w-fit"
          >
            <svg
              width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              className={`transition-transform duration-150 ${showDone ? '' : '-rotate-90'}`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
            Completadas ({done.length})
          </button>

          {showDone && (
            <div className="grid gap-0.5">
              {done.map(item => (
                <div key={item.id} className="group flex items-start gap-2.5 py-0.5">

                  {/* Desmarcar */}
                  <button
                    onClick={() => handleToggle(item)}
                    aria-label="Desmarcar tarea"
                    className="shrink-0 mt-0.5 h-4 w-4 rounded border flex items-center justify-center
                               bg-emerald-500/10 border-emerald-500/25 hover:bg-emerald-500/20 transition-colors"
                  >
                    <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor"
                         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                         className="text-emerald-400/50">
                      <polyline points="1.5 4.5 3.5 6.5 7.5 2.5" />
                    </svg>
                  </button>

                  {/* Título */}
                  <span className="flex-1 min-w-0 text-sm line-clamp-2 break-words line-through text-slate-600">
                    {item.title}
                  </span>

                  {/* Eliminar */}
                  <button
                    onClick={() => handleDelete(item.id)}
                    aria-label="Eliminar tarea"
                    className="shrink-0 opacity-0 group-hover:opacity-100 text-slate-600
                               hover:text-red-400 transition-colors"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>

                </div>
              ))}
            </div>
          )}

        </div>
      )}

    </div>
  )
}
