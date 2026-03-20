'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

type ProjectRow = {
  id:             string
  name:           string
  project_status: string
  progress:       number
  current_phase:  string | null
  current_task:   string | null
  clients:        { id: string; business_name: string } | null
}

type ProjectStatus = 'planning' | 'active' | 'paused' | 'review' | 'done' | 'cancelled'

// ── Constants ──────────────────────────────────────────────────────────────

const PHASES = [
  'Diagnóstico',
  'Recolección de activos',
  'Estrategia y estructura',
  'Implementación',
  'Revisión y ajustes',
  'Seguimiento y optimización',
]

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

// ── Placeholder helpers ────────────────────────────────────────────────────

function clientHue(name: string) {
  let hash = 0
  for (const ch of name) hash = ch.charCodeAt(0) + ((hash << 5) - hash)
  return Math.abs(hash) % 360
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

// ── Helper components ──────────────────────────────────────────────────────

function ProgressBar({ value }: { value: number }) {
  const done = value === 100
  return (
    <div className="h-1 w-full rounded-full bg-white/[0.07] overflow-hidden">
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

// ── Main component ─────────────────────────────────────────────────────────

export default function ProyectosPage() {
  const router = useRouter()

  const [projects,   setProjects]   = useState<ProjectRow[]>([])
  const [loading,    setLoading]    = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    setFetchError(null)
    const { data, error } = await supabase
      .from('projects')
      .select('id, name, project_status, progress, current_phase, current_task, clients(id, business_name)')
      .order('created_at', { ascending: false })
    setLoading(false)
    if (error) { setFetchError(`Error: ${error.message} (${error.code})`); return }
    setProjects((data ?? []).map(p => ({
      ...p,
      clients: Array.isArray(p.clients) ? (p.clients[0] ?? null) : p.clients,
    })) as ProjectRow[])
  }

  return (
    <div>

      <div className="mb-6">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">Panel</p>
        <h1 className="text-2xl font-bold text-white">Proyectos</h1>
      </div>

      {loading && <p className="text-slate-500 text-sm">Cargando proyectos...</p>}

      {fetchError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">
          {fetchError}
        </div>
      )}

      {!loading && !fetchError && projects.length === 0 && (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-16 text-center">
          <p className="text-slate-500 text-sm">Aún no hay proyectos registrados.</p>
          <p className="mt-2 text-xs text-slate-600">Créalos desde la ficha de cada cliente.</p>
        </div>
      )}

      {projects.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(p => {
              const clientName = p.clients?.business_name ?? ''
              const hue        = clientHue(clientName || p.name)
              const statusCls  = PROJECT_STATUS_STYLES[p.project_status as ProjectStatus] ?? PROJECT_STATUS_STYLES.planning
              const phaseIdx   = p.current_phase ? PHASES.indexOf(p.current_phase) : -1

              return (
                <div
                  key={p.id}
                  onClick={() => router.push(`/dashboard/proyectos/${p.id}`)}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.02]
                             hover:border-white/[0.13] hover:bg-white/[0.035]
                             overflow-hidden cursor-pointer transition-all duration-150 flex flex-col"
                >
                  {/* Cover */}
                  <div
                    className="h-20 w-full flex items-center justify-center shrink-0 relative overflow-hidden"
                    style={{ background: `hsl(${hue} 22% 10%)` }}
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(ellipse at 50% 60%, hsl(${hue} 40% 20% / 0.5) 0%, transparent 70%)`,
                      }}
                    />
                    <span
                      className="relative z-10 text-xl font-bold tracking-tight select-none"
                      style={{ color: `hsl(${hue} 55% 65%)` }}
                    >
                      {clientName ? initials(clientName) : '—'}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="flex flex-col gap-3 px-4 py-4 flex-1">

                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-white leading-snug line-clamp-2 flex-1">
                        {p.name}
                      </p>
                      <span
                        className={`shrink-0 border rounded-full text-[10px] font-semibold px-2 py-0.5
                                    ${statusCls}`}
                      >
                        {PROJECT_STATUS_LABELS[p.project_status as ProjectStatus] ?? p.project_status}
                      </span>
                    </div>

                    {clientName && (
                      <p className="text-[11px] text-slate-500 truncate -mt-1">{clientName}</p>
                    )}

                    {p.current_phase && (
                      <p className="text-[11px] text-slate-400 truncate">
                        {phaseIdx >= 0 && (
                          <span className="text-slate-600 mr-1">{phaseIdx + 1}/{PHASES.length} ·</span>
                        )}
                        {p.current_phase}
                      </p>
                    )}

                    <div className="grid gap-1.5 mt-auto pt-1">
                      <ProgressBar value={p.progress} />
                      <p className="text-[10px] text-slate-500">
                        <span className="text-slate-400 font-medium">{p.progress}%</span>
                        {p.current_task ? ` · ${p.current_task}` : ''}
                      </p>
                    </div>

                  </div>
                </div>
              )
            })}
          </div>

          <p className="mt-5 text-xs text-slate-600">
            {projects.length} proyecto{projects.length !== 1 ? 's' : ''} en total
          </p>
        </>
      )}

    </div>
  )
}
