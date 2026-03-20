'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import ProjectClientAssetsCard, { type ClientAsset } from '@/components/dashboard/projects/project-client-assets-card'
import ProjectDeliverablesCard, { type ProjectDeliverable } from '@/components/dashboard/projects/project-deliverables-card'
import ProjectNotesCard from '@/components/dashboard/projects/project-notes-card'
import ProjectOperativeCard from '@/components/dashboard/projects/project-operative-card'

// ── Types ──────────────────────────────────────────────────────────────────

type Project = {
  id:           string
  name:         string
  description:  string | null
  project_status: string
  progress:     number
  current_phase: string | null
  current_task: string | null
  next_step:    string | null
  start_date:   string | null
  due_date:     string | null
  results_date: string | null
  notes:        string | null
  clients:      { id: string; business_name: string } | null
  client_assets:  ClientAsset[]
  deliverables:   ProjectDeliverable[]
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

const PROJECT_STATUSES = Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]

// ── Helper components ──────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
      {children}
    </p>
  )
}

function formatDate(iso: string | null) {
  if (!iso) return null
  return new Date(iso).toLocaleDateString('es-PE', {
    day: '2-digit', month: 'long', year: 'numeric',
  })
}

// ── Main component ─────────────────────────────────────────────────────────

export default function ProjectDetailPage() {
  const { id }   = useParams<{ id: string }>()
  const router   = useRouter()

  const [project,      setProject]      = useState<Project | null>(null)
  const [loading,      setLoading]      = useState(true)
  const [notFound,     setNotFound]     = useState(false)
  const [savingStatus, setSavingStatus] = useState(false)

  useEffect(() => {
    if (id) load(id)
  }, [id])

  async function load(projectId: string) {
    setLoading(true)
    const { data, error } = await supabase
      .from('projects')
      .select(`
        id, name, description, project_status, progress,
        current_phase, current_task, next_step,
        start_date, due_date, results_date, notes,
        clients(id, business_name),
        project_client_assets(id, label, is_received, sort_order, created_at),
        project_deliverables(id, label, done, sort_order, created_at)
      `)
      .eq('id', projectId)
      .single()
    setLoading(false)
    if (error || !data) { setNotFound(true); return }
    const rawAssets       = Array.isArray(data.project_client_assets) ? data.project_client_assets : []
    const rawDeliverables = Array.isArray(data.project_deliverables)   ? data.project_deliverables   : []
    setProject({
      ...data,
      clients:      Array.isArray(data.clients) ? (data.clients[0] ?? null) : data.clients,
      client_assets: (rawAssets as ClientAsset[]).sort(
        (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
      ),
      deliverables: (rawDeliverables as ProjectDeliverable[]).sort(
        (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
      ),
    } as Project)
  }

  async function handleStatusChange(newStatus: string) {
    if (!project) return
    const prev = project.project_status
    setProject(p => p ? { ...p, project_status: newStatus } : p)
    setSavingStatus(true)
    const { error } = await supabase
      .from('projects').update({ project_status: newStatus }).eq('id', project.id)
    setSavingStatus(false)
    if (error) setProject(p => p ? { ...p, project_status: prev } : p)
  }

  // ── Loading / error states ──

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-slate-500 text-sm">Cargando proyecto...</p>
      </div>
    )
  }

  if (notFound || !project) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <p className="text-slate-400 text-sm">Proyecto no encontrado.</p>
        <Link
          href="/dashboard/proyectos"
          className="text-xs text-slate-500 underline underline-offset-4 hover:text-white transition-colors"
        >
          Volver a proyectos
        </Link>
      </div>
    )
  }

  const statusCls = PROJECT_STATUS_STYLES[project.project_status as ProjectStatus] ?? PROJECT_STATUS_STYLES.planning

  // ── Render ──

  return (
    <div className="max-w-4xl mx-auto">

      {/* Breadcrumb */}
      <div className="mb-7">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">Panel</p>
        <h1 className="text-2xl font-bold text-white leading-tight">
          <button
            onClick={() => router.push('/dashboard/proyectos')}
            className="text-slate-500 font-normal hover:text-slate-300 transition-colors duration-150"
          >
            Proyectos
          </button>
          <span className="text-slate-700 mx-2 font-light select-none">/</span>
          {project.name}
        </h1>
        {project.clients && (
          <p className="mt-1 text-sm text-slate-500">{project.clients.business_name}</p>
        )}
      </div>

      {/* Estado + acciones */}
      <div className="flex items-center gap-3 mb-8">
        <select
          value={project.project_status}
          onChange={e => handleStatusChange(e.target.value)}
          disabled={savingStatus}
          className={`border rounded-full text-xs font-semibold px-3 py-1 outline-none
                      cursor-pointer appearance-none transition-all duration-150 disabled:opacity-50
                      ${statusCls}`}
        >
          {PROJECT_STATUSES.map(s => (
            <option key={s} value={s} className="bg-[#0d0d17] text-slate-200">
              {PROJECT_STATUS_LABELS[s]}
            </option>
          ))}
        </select>

        <Link
          href={`/dashboard/proyectos/${project.id}/diagnostico`}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                     bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                     transition-all duration-150"
        >
          Diagnóstico
        </Link>
      </div>

      {/* Cuerpo principal — dos columnas en desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* ── Columna izquierda: operativo ── */}
        <div className="flex flex-col gap-5">

          <ProjectOperativeCard
            projectId={project.id}
            description={project.description}
            current_phase={project.current_phase}
            current_task={project.current_task}
            next_step={project.next_step}
            progress={project.progress}
          />

          {/* Fechas */}
          {(project.start_date || project.due_date || project.results_date) && (
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 grid gap-3">
              <SectionLabel>Fechas</SectionLabel>
              <div className="grid gap-2.5">
                {project.start_date && (
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-600">Inicio</span>
                    <span className="text-sm text-slate-300 tabular-nums">{formatDate(project.start_date)}</span>
                  </div>
                )}
                {project.due_date && (
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-600">Objetivo de entrega</span>
                    <span className="text-sm text-slate-200 font-medium tabular-nums">{formatDate(project.due_date)}</span>
                  </div>
                )}
                {project.results_date && (
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-600">Primeros resultados</span>
                    <span className="text-sm text-slate-200 font-medium tabular-nums">{formatDate(project.results_date)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* ── Columna derecha: activos y entregables ── */}
        <div className="flex flex-col gap-5">

          {/* Activos pendientes del cliente */}
          <ProjectClientAssetsCard
            projectId={project.id}
            initialAssets={project.client_assets}
          />

          {/* Entregables */}
          <ProjectDeliverablesCard
            projectId={project.id}
            initialDeliverables={project.deliverables}
          />

          {/* Notas internas */}
          <ProjectNotesCard
            projectId={project.id}
            initialNotes={project.notes}
          />

        </div>

      </div>

    </div>
  )
}
