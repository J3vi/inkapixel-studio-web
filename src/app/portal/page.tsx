'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

// ── Types ─────────────────────────────────────────────────────────────────────

type Access = {
  role:      'admin' | 'client'
  client_id: string
  clients:   { business_name: string } | null
}

type Project = {
  id:             string
  name:           string
  project_status: string
  progress:       number
  current_phase:  string | null
  current_task:   string | null
}

type Status = 'planning' | 'active' | 'paused' | 'review' | 'done' | 'cancelled'

// ── Constants ─────────────────────────────────────────────────────────────────

const PHASES = [
  'Diagnóstico',
  'Recolección de activos',
  'Estrategia y estructura',
  'Implementación',
  'Revisión y ajustes',
  'Seguimiento y optimización',
]

const STATUS_LABELS: Record<Status, string> = {
  planning:  'Planificando',
  active:    'Activo',
  paused:    'Pausado',
  review:    'En revisión',
  done:      'Completado',
  cancelled: 'Cancelado',
}

const STATUS_STYLES: Record<Status, string> = {
  planning:  'text-slate-400  bg-slate-400/10   border-slate-400/20',
  active:    'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  paused:    'text-yellow-400 bg-yellow-400/10  border-yellow-400/20',
  review:    'text-sky-400    bg-sky-400/10     border-sky-400/20',
  done:      'text-violet-400 bg-violet-400/10  border-violet-400/20',
  cancelled: 'text-red-400/70 bg-red-400/10     border-red-400/20',
}

const STATUS_ACCENT: Record<Status, string> = {
  planning:  'bg-slate-400/30',
  active:    'bg-emerald-400/50',
  paused:    'bg-yellow-400/40',
  review:    'bg-sky-400/45',
  done:      'bg-violet-400/45',
  cancelled: 'bg-red-400/25',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PortalPage() {
  const router = useRouter()

  const [access,   setAccess]   = useState<Access | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [state,    setState]    = useState<'loading' | 'no-access' | 'ready'>('loading')

  useEffect(() => { init() }, [])

  async function init() {
    // 1. Sesión activa
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.replace('/'); return }

    // 2. Buscar acceso activo para este usuario
    const { data: accessData } = await supabase
      .from('client_access')
      .select('role, client_id, clients ( business_name )')
      .eq('user_id', session.user.id)
      .eq('is_active', true)
      .maybeSingle()

    // Sin acceso activo
    if (!accessData) { setState('no-access'); return }

    // Admin → va al dashboard interno, no al portal
    if (accessData.role === 'admin') {
      router.replace('/dashboard')
      return
    }

    const parsedAccess: Access = {
      role:      accessData.role,
      client_id: accessData.client_id,
      clients:   Array.isArray(accessData.clients)
        ? (accessData.clients[0] ?? null)
        : accessData.clients as { business_name: string } | null,
    }

    setAccess(parsedAccess)

    // 3. Proyectos solo de su cliente
    const { data: projectData } = await supabase
      .from('projects')
      .select('id, name, project_status, progress, current_phase, current_task')
      .eq('client_id', parsedAccess.client_id)
      .order('created_at', { ascending: false })

    setProjects(projectData ?? [])
    setState('ready')
  }

  // ── States ─────────────────────────────────────────────────────────────────

  if (state === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-slate-500 text-sm">Cargando…</p>
      </div>
    )
  }

  if (state === 'no-access') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center">
        <div className="w-10 h-10 rounded-full border border-white/[0.08] bg-white/[0.03]
                        flex items-center justify-center">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <div>
          <p className="text-white font-medium mb-1">Sin acceso activo</p>
          <p className="text-sm text-slate-500 max-w-xs">
            Tu cuenta no tiene un acceso activo configurado.
            Contacta a InkaPixel Studio para que activen tu acceso.
          </p>
        </div>
      </div>
    )
  }

  const clientName = access?.clients?.business_name ?? ''

  // ── Ready ──────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* Greeting */}
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-600 mb-1">
          Portal cliente
        </p>
        <h1 className="text-2xl font-bold text-white">
          {clientName || 'Mis proyectos'}
        </h1>
        {clientName && (
          <p className="text-sm text-slate-500 mt-1">
            Aquí puedes ver el avance de tus proyectos.
          </p>
        )}
      </div>

      {/* Projects */}
      {projects.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-16 text-center">
          <p className="text-slate-500 text-sm">Aún no hay proyectos registrados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {projects.map(p => {
            const status  = p.project_status as Status
            const accent  = STATUS_ACCENT[status]  ?? STATUS_ACCENT.planning
            const badge   = STATUS_STYLES[status]   ?? STATUS_STYLES.planning
            const label   = STATUS_LABELS[status]   ?? status
            const phaseIdx = p.current_phase ? PHASES.indexOf(p.current_phase) : -1

            return (
              <div
                key={p.id}
                onClick={() => router.push(`/portal/proyecto/${p.id}`)}
                className="group rounded-2xl border border-white/[0.07] bg-white/[0.02]
                           hover:border-white/[0.13] hover:bg-white/[0.035]
                           overflow-hidden cursor-pointer transition-all duration-150 flex flex-col"
              >
                {/* Accent strip */}
                <div className={`h-[2.5px] w-full shrink-0 ${accent}`} />

                <div className="flex flex-col gap-3 px-4 pt-4 pb-4 flex-1">

                  {/* Nombre + estado */}
                  <div>
                    <p className="text-[13px] font-bold text-white leading-snug line-clamp-2 mb-2">
                      {p.name}
                    </p>
                    <span className={`inline-flex items-center gap-1.5 border rounded-full
                                      text-[10px] font-semibold px-2 py-0.5 ${badge}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0 opacity-70" />
                      {label}
                    </span>
                  </div>

                  {/* Fase */}
                  {p.current_phase && (
                    <p className="text-[11px] text-slate-400 truncate">
                      {phaseIdx >= 0 && (
                        <span className="text-slate-600 mr-1">{phaseIdx + 1}/{PHASES.length} ·</span>
                      )}
                      {p.current_phase}
                    </p>
                  )}

                  {/* Progreso */}
                  <div className="mt-auto pt-1 grid gap-1.5">
                    <div className="h-1 w-full rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${p.progress}%`,
                          background: p.progress === 100
                            ? 'rgb(167 139 250 / 0.65)'
                            : 'rgb(148 163 184 / 0.35)',
                        }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-500">
                      <span className="text-slate-400 font-medium">{p.progress}%</span>
                      {p.current_task && (
                        <span className="text-slate-600"> · {p.current_task}</span>
                      )}
                    </p>
                  </div>

                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
