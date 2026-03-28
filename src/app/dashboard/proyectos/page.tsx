'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

type ProjectRow = {
  id:             string
  name:           string
  project_status: string
  progress:       number
  current_phase:  string | null
  current_task:   string | null
  client_id:      string | null
  clients:        { id: string; business_name: string; image_url: string | null } | null
}

type ClientOption = { id: string; business_name: string }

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

const PROJECT_STATUSES: ProjectStatus[] = ['planning', 'active', 'paused', 'review', 'done', 'cancelled']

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

// ── Placeholder helpers ────────────────────────────────────────────────────

function clientHue(name: string) {
  let hash = 0
  for (const ch of name) hash = ch.charCodeAt(0) + ((hash << 5) - hash)
  return Math.abs(hash) % 360
}

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

// ── ClientAvatar ───────────────────────────────────────────────────────────

function ClientAvatar({
  url, name,
}: {
  url:  string | null
  name: string
}) {
  const ini = name ? initials(name) : '—'
  const hue = clientHue(name || '?')

  if (url) {
    return (
      <img
        src={url}
        alt={name}
        className="h-11 w-11 rounded-full object-cover border border-white/[0.10] shrink-0"
      />
    )
  }
  return (
    <div
      className="h-11 w-11 rounded-full flex items-center justify-center
                 text-sm font-bold shrink-0 border border-white/[0.08]"
      style={{
        background: `hsl(${hue} 22% 12%)`,
        color:      `hsl(${hue} 55% 62%)`,
      }}
    >
      {ini}
    </div>
  )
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

  const [projects,      setProjects]      = useState<ProjectRow[]>([])
  const [loading,       setLoading]       = useState(true)
  const [fetchError,    setFetchError]    = useState<string | null>(null)
  const [allClients,    setAllClients]    = useState<ClientOption[]>([])
  const [editingP,      setEditingP]      = useState<ProjectRow | null>(null)
  const [editForm,      setEditForm]      = useState({ name: '', project_status: '', client_id: '' })
  const [savingEdit,    setSavingEdit]    = useState(false)

  useEffect(() => {
    load()
    supabase.from('clients').select('id, business_name').eq('is_archived', false)
      .order('business_name').then(({ data }) => setAllClients(data ?? []))
  }, [])

  function openEdit(p: ProjectRow) {
    setEditingP(p)
    setEditForm({ name: p.name, project_status: p.project_status, client_id: p.client_id ?? '' })
  }

  async function handleEditSave(e: React.FormEvent) {
    e.preventDefault()
    if (!editingP) return
    setSavingEdit(true)
    const { data, error } = await supabase
      .from('projects')
      .update({ name: editForm.name, project_status: editForm.project_status, client_id: editForm.client_id || editingP.client_id })
      .eq('id', editingP.id)
      .select('id, name, project_status, progress, current_phase, current_task, client_id, clients(id, business_name, image_url)')
      .single()
    setSavingEdit(false)
    if (error) { console.error('handleEditSave failed:', error); return }
    if (data) {
      const row = { ...data, clients: Array.isArray(data.clients) ? (data.clients[0] ?? null) : data.clients } as ProjectRow
      setProjects(ps => ps.map(p => p.id === editingP.id ? row : p))
      setEditingP(null)
    }
  }

  async function handleArchive(id: string) {
    const { error } = await supabase
      .from('projects').update({ is_archived: true }).eq('id', id)
    if (error) { console.error('handleArchive failed:', error); return }
    setProjects(ps => ps.filter(p => p.id !== id))
  }

  function handleDelete(_id: string) {
    // TODO: implementar lógica de eliminación de proyecto
  }

  async function load() {
    setLoading(true)
    setFetchError(null)
    const { data, error } = await supabase
      .from('projects')
      .select('id, name, project_status, progress, current_phase, current_task, client_id, clients(id, business_name, image_url)')
      .eq('is_archived', false)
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

      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">Panel</p>
          <h1 className="text-2xl font-bold text-white">Proyectos</h1>
        </div>
        <Link href="/dashboard/proyectos/archivados"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium
                         border border-white/[0.07] text-slate-500
                         hover:text-slate-300 hover:border-white/[0.12]
                         transition-colors duration-150">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="21 8 21 21 3 21 3 8" />
            <rect x="1" y="3" width="22" height="5" />
            <line x1="10" y1="12" x2="14" y2="12" />
          </svg>
          Archivados
        </Link>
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
              const imageUrl   = p.clients?.image_url     ?? null
              const status     = p.project_status as ProjectStatus
              const statusCls  = PROJECT_STATUS_STYLES[status] ?? PROJECT_STATUS_STYLES.planning
              const accent     = PROJECT_STATUS_ACCENT[status]  ?? PROJECT_STATUS_ACCENT.planning
              const dot        = PROJECT_STATUS_DOT[status]     ?? PROJECT_STATUS_DOT.planning
              const phaseIdx   = p.current_phase ? PHASES.indexOf(p.current_phase) : -1

              return (
                <div
                  key={p.id}
                  onClick={() => router.push(`/dashboard/proyectos/${p.id}`)}
                  className="group rounded-2xl border border-white/[0.07] bg-white/[0.02]
                             hover:border-white/[0.13] hover:bg-white/[0.035]
                             overflow-hidden cursor-pointer transition-all duration-150 flex flex-col"
                >
                  {/* Status accent strip */}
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

                    {/* Fase */}
                    {p.current_phase && (
                      <p className="text-[11px] text-slate-400 truncate">
                        {phaseIdx >= 0
                          ? <span className="text-slate-600 mr-1">{phaseIdx + 1}/{PHASES.length} ·</span>
                          : null
                        }
                        {p.current_phase}
                      </p>
                    )}

                    {/* Progreso */}
                    <div className="grid gap-1.5 mt-auto pt-1">
                      <ProgressBar value={p.progress} />
                      <p className="text-[10px] text-slate-500">
                        <span className="text-slate-400 font-medium">{p.progress}%</span>
                        {p.current_task
                          ? <span className="text-slate-600"> · {p.current_task}</span>
                          : null
                        }
                      </p>
                    </div>

                  </div>

                  {/* Footer acciones */}
                  <div
                    onClick={e => e.stopPropagation()}
                    className="px-4 py-3 border-t border-white/[0.04] flex items-center justify-end gap-0.5"
                  >
                    <button
                      onClick={() => handleArchive(p.id)}
                      aria-label="Archivar proyecto"
                      className="h-6 w-6 grid place-items-center rounded-md
                                 text-slate-600 hover:text-slate-300 hover:bg-white/[0.06] transition-all duration-150">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                           strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="21 8 21 21 3 21 3 8" />
                        <rect x="1" y="3" width="22" height="5" />
                        <line x1="10" y1="12" x2="14" y2="12" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      aria-label="Eliminar proyecto"
                      className="h-6 w-6 grid place-items-center rounded-md
                                 text-slate-600 hover:text-red-400/70 hover:bg-red-400/[0.07] transition-all duration-150">
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor"
                           strokeWidth="1.8" strokeLinecap="round">
                        <line x1="1" y1="1" x2="9" y2="9" />
                        <line x1="9" y1="1" x2="1" y2="9" />
                      </svg>
                    </button>
                    <button
                      onClick={() => openEdit(p)}
                      aria-label="Editar proyecto"
                      className="h-6 w-6 grid place-items-center rounded-md
                                 text-slate-500 hover:text-slate-200 hover:bg-white/[0.07] transition-all duration-150">
                      <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor"
                           strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M8 1.5l1.5 1.5L3 9.5H1.5V8L8 1.5z" />
                      </svg>
                    </button>
                  </div>

                </div>
              )
            })}
          </div>

          <p className="mt-5 text-xs text-slate-700">
            {projects.length} proyecto{projects.length !== 1 ? 's' : ''} en total
          </p>
        </>
      )}

      {/* ── Modal editar proyecto ── */}
      {editingP && (
        <>
          <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
               onClick={() => setEditingP(null)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="w-full max-w-sm rounded-2xl border border-white/[0.10]
                            bg-[#0d0d17] shadow-2xl overflow-hidden">

              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
                <h2 className="text-base font-bold text-white">Editar proyecto</h2>
                <button onClick={() => setEditingP(null)}
                        className="grid h-7 w-7 place-items-center rounded-md text-slate-500
                                   hover:text-white hover:bg-white/5 transition-colors duration-150">
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor"
                       strokeWidth="1.8" strokeLinecap="round">
                    <line x1="1" y1="1" x2="12" y2="12" /><line x1="12" y1="1" x2="1" y2="12" />
                  </svg>
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleEditSave} className="px-6 py-5 flex flex-col gap-4">

                <div className="grid gap-1.5">
                  <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                    Nombre <span className="text-red-400">*</span>
                  </label>
                  <input required type="text"
                         value={editForm.name}
                         onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                         className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                    px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                                    outline-none focus:border-slate-500 transition-colors duration-150" />
                </div>

                <div className="grid gap-1.5">
                  <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                    Estado
                  </label>
                  <select value={editForm.project_status}
                          onChange={e => setEditForm(f => ({ ...f, project_status: e.target.value }))}
                          className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                     px-3.5 py-2.5 text-sm text-white
                                     outline-none focus:border-slate-500 transition-colors duration-150
                                     appearance-none cursor-pointer">
                    {PROJECT_STATUSES.map(s => (
                      <option key={s} value={s} className="bg-[#0d0d17] text-slate-200">
                        {PROJECT_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>

                {allClients.length > 0 && (
                  <div className="grid gap-1.5">
                    <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                      Cliente asignado
                    </label>
                    <select value={editForm.client_id}
                            onChange={e => setEditForm(f => ({ ...f, client_id: e.target.value }))}
                            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                       px-3.5 py-2.5 text-sm text-white
                                       outline-none focus:border-slate-500 transition-colors duration-150
                                       appearance-none cursor-pointer">
                      {allClients.map(c => (
                        <option key={c.id} value={c.id} className="bg-[#0d0d17] text-slate-200">
                          {c.business_name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button type="button" onClick={() => setEditingP(null)}
                          className="px-4 py-2 rounded-xl text-sm text-slate-400
                                     hover:text-white hover:bg-white/[0.05] transition-colors duration-150">
                    Cancelar
                  </button>
                  <button type="submit" disabled={savingEdit}
                          className="px-4 py-2 rounded-xl text-sm font-semibold
                                     bg-white/[0.07] border border-white/[0.10] text-white
                                     hover:bg-white/[0.12] disabled:opacity-40 disabled:cursor-not-allowed
                                     transition-colors duration-150">
                    {savingEdit ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </div>

              </form>
            </div>
          </div>
        </>
      )}

    </div>
  )
}
