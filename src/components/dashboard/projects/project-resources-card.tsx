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
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function truncateUrl(url: string, max = 45): string {
  try {
    const { host, pathname } = new URL(url)
    const full = host + pathname
    return full.length > max ? full.slice(0, max) + '…' : full
  } catch {
    return url.length > max ? url.slice(0, max) + '…' : url
  }
}

// ── Component ────────────────────────────────────────────────────────────────

export default function ProjectResourcesCard({ projectId, initialResources }: Props) {
  const [items,   setItems]   = useState<ProjectResource[]>(initialResources)
  const [newName, setNewName] = useState('')
  const [newUrl,  setNewUrl]  = useState('')
  const [adding,  setAdding]  = useState(false)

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

  return (
    <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">

      {/* Header */}
      <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">
        Recursos del proyecto
      </p>

      {/* Lista */}
      {items.length === 0 && (
        <p className="text-sm text-slate-500">Sin recursos guardados.</p>
      )}

      {items.length > 0 && (
        <div className="grid gap-1">
          {items.map(item => (
            <div key={item.id} className="flex items-center gap-2.5 group py-1 min-w-0">

              {/* Nombre + URL */}
              <div className="flex-1 min-w-0 grid gap-0.5">
                <span className="text-sm text-slate-200 truncate">{item.name}</span>
                <span className="text-xs text-slate-500 truncate font-mono">
                  {truncateUrl(item.url)}
                </span>
              </div>

              {/* Abrir */}
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg border
                           border-white/10 bg-white/[0.04] text-slate-400
                           hover:bg-white/[0.08] hover:text-white transition-all duration-150"
              >
                Abrir ↗
              </a>

              {/* Eliminar */}
              <button
                onClick={() => handleDelete(item.id)}
                aria-label="Eliminar recurso"
                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity
                           text-slate-500 hover:text-red-400"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

            </div>
          ))}
        </div>
      )}

      {/* Formulario para agregar */}
      <div className="grid gap-2 pt-1 border-t border-white/[0.07]">
        <input
          type="text"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder="Nombre del recurso *"
          disabled={adding}
          className="rounded-lg border border-white/[0.15] bg-white/[0.06]
                     px-3 py-1.5 text-sm text-white placeholder:text-slate-500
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
            className="flex-1 min-w-0 rounded-lg border border-white/[0.15] bg-white/[0.06]
                       px-3 py-1.5 text-sm text-white placeholder:text-slate-500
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
