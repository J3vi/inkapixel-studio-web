'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

// ── Types ────────────────────────────────────────────────────────────────────

export type ProjectResource = {
  id:         string
  name:       string
  url:        string
  created_at: string
}

type Props = {
  projectId:        string
  initialResources: ProjectResource[]
  compact?:         boolean
}

// ── Component ────────────────────────────────────────────────────────────────

export default function ProjectResourcesCard({ projectId, initialResources, compact = false }: Props) {
  const [items,       setItems]       = useState<ProjectResource[]>(initialResources)
  const [newName,     setNewName]     = useState('')
  const [newUrl,      setNewUrl]      = useState('')
  const [adding,      setAdding]      = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)

  const canAdd = newName.trim().length > 0 && newUrl.trim().length > 0

  async function handleAdd() {
    const name = newName.trim()
    const url  = newUrl.trim()
    if (!name || !url) return
    setAdding(true)
    const { data, error } = await supabase
      .from('project_resources')
      .insert({ project_id: projectId, name, url })
      .select('id, name, url, created_at')
      .single()
    setAdding(false)
    if (error || !data) return
    setItems(prev => [...prev, data as ProjectResource])
    setNewName('')
    setNewUrl('')
  }

  async function handleDelete(id: string) {
    setItems(prev => prev.filter(r => r.id !== id))
    await supabase.from('project_resources').delete().eq('id', id)
  }

  // ── Compact variant (header) ──────────────────────────────────────────────

  if (compact) {
    return (
      <div className="flex flex-col items-end gap-1.5">
        <div className="flex flex-wrap gap-1 justify-end">
          {items.map(item => (
            <div key={item.id} className="group relative">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2 py-1 rounded-md border border-white/[0.08]
                           bg-white/[0.03] text-[11px] text-slate-400
                           hover:bg-white/[0.07] hover:text-white transition-all duration-150"
              >
                {item.name}
                <span className="text-slate-600 text-[10px]">↗</span>
              </a>
              <button
                onClick={() => handleDelete(item.id)}
                aria-label="Eliminar recurso"
                className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full
                           bg-[#0d0d17] border border-white/[0.08]
                           flex items-center justify-center
                           opacity-0 group-hover:opacity-100 transition-opacity
                           text-slate-500 hover:text-red-400"
              >
                <svg width="6" height="6" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
          <button
            onClick={() => setShowAddForm(v => !v)}
            aria-label={showAddForm ? 'Cerrar' : 'Agregar recurso'}
            className={`h-6 w-6 rounded-md border flex items-center justify-center transition-colors
                        ${showAddForm
                          ? 'border-white/15 bg-white/[0.06] text-slate-300'
                          : 'border-white/[0.08] bg-white/[0.03] text-slate-600 hover:text-slate-400'
                        }`}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                 className={`transition-transform duration-150 ${showAddForm ? 'rotate-45' : ''}`}>
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>

        {showAddForm && (
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Nombre"
              disabled={adding}
              className="w-24 rounded-md border border-white/[0.10] bg-white/[0.04]
                         px-2 py-1 text-[11px] text-white placeholder:text-slate-600
                         outline-none focus:border-slate-500 transition-colors disabled:opacity-50"
            />
            <input
              type="url"
              value={newUrl}
              onChange={e => setNewUrl(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
              placeholder="https://..."
              disabled={adding}
              className="w-32 rounded-md border border-white/[0.10] bg-white/[0.04]
                         px-2 py-1 text-[11px] text-white placeholder:text-slate-600
                         outline-none focus:border-slate-500 transition-colors disabled:opacity-50"
            />
            <button
              onClick={handleAdd}
              disabled={!canAdd || adding}
              className={`shrink-0 px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors
                          ${canAdd && !adding
                            ? 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                            : 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                          }`}
            >
              {adding ? '…' : '+'}
            </button>
          </div>
        )}
      </div>
    )
  }

  // ── Full card variant (default) ───────────────────────────────────────────

  return (
    <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-4 grid gap-3">

      {/* Header */}
      <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">
        Recursos
      </p>

      {/* Chips */}
      {items.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {items.map(item => (
            <div key={item.id} className="group relative">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10
                           bg-white/[0.04] text-sm text-slate-300
                           hover:bg-white/[0.08] hover:text-white transition-all duration-150"
              >
                {item.name}
                <span className="text-slate-500 text-[11px]">↗</span>
              </a>
              <button
                onClick={() => handleDelete(item.id)}
                aria-label="Eliminar recurso"
                className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full
                           bg-[#0d0d17] border border-white/10
                           flex items-center justify-center
                           opacity-0 group-hover:opacity-100 transition-opacity
                           text-slate-500 hover:text-red-400"
              >
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {items.length === 0 && (
        <p className="text-xs text-slate-500 italic">Sin recursos guardados.</p>
      )}

      {/* Formulario agregar */}
      <div className="grid gap-2 pt-1 border-t border-white/[0.07]">
        <input
          type="text"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder="Nombre del recurso"
          disabled={adding}
          className="rounded-lg border border-white/[0.10] bg-white/[0.04]
                     px-3 py-1.5 text-xs text-white placeholder:text-slate-500
                     outline-none focus:border-slate-400 transition-colors disabled:opacity-50"
        />
        <div className="flex items-center gap-2">
          <input
            type="url"
            value={newUrl}
            onChange={e => setNewUrl(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
            placeholder="https://..."
            disabled={adding}
            className="flex-1 min-w-0 rounded-lg border border-white/[0.10] bg-white/[0.04]
                       px-3 py-1.5 text-xs text-white placeholder:text-slate-500
                       outline-none focus:border-slate-400 transition-colors disabled:opacity-50"
          />
          <button
            onClick={handleAdd}
            disabled={!canAdd || adding}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors
                        ${canAdd && !adding
                          ? 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                          : 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                        }`}
          >
            Agregar
          </button>
        </div>
      </div>

    </div>
  )
}
