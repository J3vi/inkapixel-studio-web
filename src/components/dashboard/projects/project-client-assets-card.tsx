'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

// ── Types ───────────────────────────────────────────────────────────────────

export type ClientAsset = {
  id:          string
  label:       string
  is_received: boolean
  sort_order:  number
  created_at:  string
}

type Props = {
  projectId:     string
  initialAssets: ClientAsset[]
}

// ── Component ────────────────────────────────────────────────────────────────

export default function ProjectClientAssetsCard({ projectId, initialAssets }: Props) {
  const [assets,   setAssets]   = useState<ClientAsset[]>(initialAssets)
  const [newLabel, setNewLabel] = useState('')
  const [adding,   setAdding]   = useState(false)

  async function handleAdd() {
    const label = newLabel.trim()
    if (!label) return
    setAdding(true)
    const maxOrder = assets.length > 0 ? Math.max(...assets.map(a => a.sort_order)) : -1
    const { data, error } = await supabase
      .from('project_client_assets')
      .insert({ project_id: projectId, label, sort_order: maxOrder + 1 })
      .select('id, label, is_received, sort_order, created_at')
      .single()
    setAdding(false)
    if (error || !data) return
    setAssets(prev => [...prev, data as ClientAsset])
    setNewLabel('')
  }

  async function handleToggle(asset: ClientAsset) {
    const newVal = !asset.is_received
    setAssets(prev => prev.map(a => a.id === asset.id ? { ...a, is_received: newVal } : a))
    const { error } = await supabase
      .from('project_client_assets')
      .update({ is_received: newVal })
      .eq('id', asset.id)
    if (error) {
      setAssets(prev => prev.map(a => a.id === asset.id ? { ...a, is_received: asset.is_received } : a))
    }
  }

  async function handleDelete(id: string) {
    setAssets(prev => prev.filter(a => a.id !== id))
    await supabase.from('project_client_assets').delete().eq('id', id)
  }

  const received = assets.filter(a => a.is_received).length

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 grid gap-3">

      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
          Activos pendientes del cliente
        </p>
        {assets.length > 0 && (
          <span className="text-[10px] text-slate-600 tabular-nums">
            {received}/{assets.length}
          </span>
        )}
      </div>

      {/* Lista */}
      {assets.length === 0 && (
        <p className="text-sm text-slate-600">Sin activos registrados.</p>
      )}

      {assets.length > 0 && (
        <div className="grid gap-1">
          {assets.map(asset => (
            <div key={asset.id} className="flex items-center gap-2.5 group py-1">

              {/* Checkbox */}
              <button
                onClick={() => handleToggle(asset)}
                className={`shrink-0 h-4 w-4 rounded border flex items-center justify-center transition-colors
                            ${asset.is_received
                              ? 'bg-emerald-500/25 border-emerald-500/40'
                              : 'border-white/20 hover:border-white/35'
                            }`}
              >
                {asset.is_received && (
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor"
                       strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                       className="text-emerald-400">
                    <polyline points="1.5 4.5 3.5 6.5 7.5 2.5" />
                  </svg>
                )}
              </button>

              {/* Label */}
              <span className={`flex-1 text-sm truncate ${asset.is_received ? 'line-through text-slate-600' : 'text-slate-200'}`}>
                {asset.label}
              </span>

              {/* Badge */}
              <span className={`shrink-0 text-[9px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full border
                                ${asset.is_received
                                  ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                                  : 'text-slate-500 bg-transparent border-white/[0.1]'
                                }`}>
                {asset.is_received ? 'Entregado' : 'Pendiente'}
              </span>

              {/* Eliminar */}
              <button
                onClick={() => handleDelete(asset.id)}
                aria-label="Eliminar"
                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-red-400"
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

      {/* Agregar nuevo */}
      <div className="flex items-center gap-2 pt-1 border-t border-white/[0.05]">
        <input
          type="text"
          value={newLabel}
          onChange={e => setNewLabel(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
          placeholder="Nuevo activo..."
          disabled={adding}
          className="flex-1 rounded-lg border border-white/[0.12] bg-white/[0.06]
                     px-3 py-1.5 text-sm text-white placeholder:text-slate-600
                     outline-none focus:border-slate-400 transition-colors disabled:opacity-50"
        />
        <button
          onClick={handleAdd}
          disabled={adding || !newLabel.trim()}
          className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors
                      ${newLabel.trim() && !adding
                        ? 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                        : 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                      }`}
        >
          Agregar
        </button>
      </div>

    </div>
  )
}
