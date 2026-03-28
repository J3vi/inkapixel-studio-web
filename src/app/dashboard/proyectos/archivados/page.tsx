'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

type ProjectRow = {
  id:             string
  name:           string
  project_status: string
  progress:       number
  current_phase:  string | null
  clients:        { business_name: string; image_url: string | null } | null
}

type ProjectStatus = 'planning' | 'active' | 'paused' | 'review' | 'done' | 'cancelled'

// ── Constants ──────────────────────────────────────────────────────────────

const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning:  'Planificando',
  active:    'Activo',
  paused:    'Pausado',
  review:    'En revisión',
  done:      'Completado',
  cancelled: 'Cancelado',
}

const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  planning:  'text-slate-400  bg-slate-400/10   border-slate-400/20',
  active:    'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  paused:    'text-yellow-400 bg-yellow-400/10  border-yellow-400/20',
  review:    'text-sky-400    bg-sky-400/10     border-sky-400/20',
  done:      'text-violet-400 bg-violet-400/10  border-violet-400/20',
  cancelled: 'text-red-400/70 bg-red-400/10     border-red-400/20',
}

const PROJECT_STATUS_ACCENT: Record<ProjectStatus, string> = {
  planning:  'bg-slate-400/30',
  active:    'bg-emerald-400/50',
  paused:    'bg-yellow-400/40',
  review:    'bg-sky-400/45',
  done:      'bg-violet-400/45',
  cancelled: 'bg-red-400/25',
}

const PROJECT_STATUS_DOT: Record<ProjectStatus, string> = {
  planning:  'bg-slate-400',
  active:    'bg-emerald-400',
  paused:    'bg-yellow-400',
  review:    'bg-sky-400',
  done:      'bg-violet-400',
  cancelled: 'bg-red-400/70',
}

// ── Helpers ────────────────────────────────────────────────────────────────

function clientHue(name: string) {
  let hash = 0
  for (const ch of name) hash = ch.charCodeAt(0) + ((hash << 5) - hash)
  return Math.abs(hash) % 360
}

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

function ClientAvatar({ url, name }: { url: string | null; name: string }) {
  const ini = name ? initials(name) : '—'
  const hue = clientHue(name || '?')
  if (url) {
    return (
      <img src={url} alt={name}
           className="h-11 w-11 rounded-full object-cover border border-white/[0.10] shrink-0" />
    )
  }
  return (
    <div className="h-11 w-11 rounded-full flex items-center justify-center
                    text-sm font-bold shrink-0 border border-white/[0.08]"
         style={{ background: `hsl(${hue} 22% 12%)`, color: `hsl(${hue} 55% 62%)` }}>
      {ini}
    </div>
  )
}

function ProgressBar({ value }: { value: number }) {
  const done = value === 100
  return (
    <div className="h-1 w-full rounded-full bg-white/[0.07] overflow-hidden">
      <div className="h-full rounded-full transition-all duration-300"
           style={{
             width: `${value}%`,
             background: done ? 'rgb(167 139 250 / 0.65)' : 'rgb(148 163 184 / 0.35)',
           }} />
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function ProyectosArchivadosPage() {
  const [projects, setProjects] = useState<ProjectRow[]>([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('projects')
        .select('id, name, project_status, progress, current_phase, clients(business_name, image_url)')
        .eq('is_archived', true)
        .order('created_at', { ascending: false })
      setProjects(
        (data ?? []).map(p => ({
          ...p,
          clients: Array.isArray(p.clients) ? (p.clients[0] ?? null) : p.clients,
        })) as ProjectRow[]
      )
      setLoading(false)
    }
    load()
  }, [])

  async function handleUnarchive(id: string) {
    const { error } = await supabase
      .from('projects').update({ is_archived: false }).eq('id', id)
    if (error) { console.error('handleUnarchive failed:', error); return }
    setProjects(ps => ps.filter(p => p.id !== id))
  }

  return (
    <div>

      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">Panel</p>
          <h1 className="text-2xl font-bold text-white">Proyectos archivados</h1>
        </div>
        <Link href="/dashboard/proyectos"
              className="flex items-center gap-1.5 text-[12px] text-slate-500
                         hover:text-slate-200 transition-colors duration-150 pt-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Volver a proyectos
        </Link>
      </div>

      {/* Carga */}
      {loading && (
        <p className="text-slate-500 text-sm animate-pulse">Cargando...</p>
      )}

      {/* Vacío */}
      {!loading && projects.length === 0 && (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-16 text-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
               className="text-slate-700 mx-auto mb-3">
            <polyline points="21 8 21 21 3 21 3 8" />
            <rect x="1" y="3" width="22" height="5" />
            <line x1="10" y1="12" x2="14" y2="12" />
          </svg>
          <p className="text-slate-600 text-sm">No hay proyectos archivados</p>
        </div>
      )}

      {/* Grid */}
      {!loading && projects.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(p => {
              const clientName = p.clients?.business_name ?? ''
              const imageUrl   = p.clients?.image_url     ?? null
              const status     = p.project_status as ProjectStatus
              const statusCls  = PROJECT_STATUS_STYLES[status] ?? PROJECT_STATUS_STYLES.planning
              const accent     = PROJECT_STATUS_ACCENT[status]  ?? PROJECT_STATUS_ACCENT.planning
              const dot        = PROJECT_STATUS_DOT[status]     ?? PROJECT_STATUS_DOT.planning

              return (
                <div key={p.id}
                     className="rounded-2xl border border-white/[0.07] bg-white/[0.02]
                                overflow-hidden flex flex-col opacity-70 hover:opacity-100
                                transition-opacity duration-150">

                  {/* Accent strip */}
                  <div className={`h-[2.5px] w-full shrink-0 ${accent}`} />

                  {/* Body */}
                  <div className="flex flex-col gap-3 px-4 pt-4 pb-4 flex-1">

                    {/* Avatar + nombre + estado */}
                    <div className="flex items-start gap-3">
                      <ClientAvatar url={imageUrl} name={clientName || p.name} />
                      <div className="flex-1 min-w-0 pt-0.5">
                        <p className="text-[13px] font-bold text-white leading-snug line-clamp-2 mb-1.5">
                          {p.name}
                        </p>
                        <span className={`inline-flex items-center gap-1.5 border rounded-full
                                          text-[10px] font-semibold px-2 py-0.5 ${statusCls}`}>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
                          {PROJECT_STATUS_LABELS[status] ?? status}
                        </span>
                      </div>
                    </div>

                    {/* Cliente */}
                    {clientName && (
                      <div className="flex items-center gap-1.5 min-w-0">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                             stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                             className="shrink-0 text-slate-600">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                        <p className="text-[11px] text-slate-500 truncate">{clientName}</p>
                      </div>
                    )}

                    {/* Progreso */}
                    <div className="grid gap-1.5 mt-auto pt-1">
                      <ProgressBar value={p.progress} />
                      <p className="text-[10px] text-slate-500">
                        <span className="text-slate-400 font-medium">{p.progress}%</span>
                      </p>
                    </div>

                  </div>

                  {/* Footer — restaurar */}
                  <div className="px-4 py-3 border-t border-white/[0.04] flex items-center justify-end">
                    <button
                      onClick={() => handleUnarchive(p.id)}
                      aria-label="Desarchivar proyecto"
                      className="h-6 px-2 flex items-center gap-1 rounded-md
                                 text-[10px] font-medium text-slate-500
                                 hover:text-slate-200 hover:bg-white/[0.07]
                                 transition-all duration-150">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                           stroke="currentColor" strokeWidth="1.8"
                           strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="21 8 21 21 3 21 3 8" />
                        <rect x="1" y="3" width="22" height="5" />
                        <polyline points="9 12 12 15 15 12" />
                        <line x1="12" y1="15" x2="12" y2="9" />
                      </svg>
                      Restaurar
                    </button>
                  </div>

                </div>
              )
            })}
          </div>

          <p className="mt-5 text-xs text-slate-700">
            {projects.length} proyecto{projects.length !== 1 ? 's' : ''} archivado{projects.length !== 1 ? 's' : ''}
          </p>
        </>
      )}

    </div>
  )
}
