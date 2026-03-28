'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import ProjectOperativeCard from '@/components/dashboard/projects/project-operative-card'
import ProjectChecklistCard, { type ChecklistItem } from '@/components/dashboard/projects/project-checklist-card'
import ProjectDeliverablesCard, { type ProjectDeliverable } from '@/components/dashboard/projects/project-deliverables-card'
import ProjectClientAssetsCard, { type ClientAsset } from '@/components/dashboard/projects/project-client-assets-card'
import ProjectResourcesCard, { type ProjectResource } from '@/components/dashboard/projects/project-resources-card'

// ── Types ─────────────────────────────────────────────────────────────────────
type Asset = {
  id: string
  title: string
  type: string | null
  url: string | null
  notes: string | null
  sort_order: number
  created_at: string
}

type Deliverable = {
  id: string
  title: string
  description: string | null
  status: string
  due_date: string | null
  delivered_at: string | null
  sort_order: number
  created_at: string
}

type Resource = {
  id: string
  title: string
  type: string | null
  url: string | null
  notes: string | null
  sort_order: number
  created_at: string
}

type Diagnostic = {
  main_goal:       string | null
  primary_channel: string | null
  main_bottleneck: string | null
  next_step:       string | null
  status:          string
}

type Project = {
  id:             string
  name:           string
  project_status: string
  progress:       number
  current_phase:  string | null
  current_task:   string | null
  next_step:      string | null
  start_date:     string | null
  due_date:       string | null
  results_date:   string | null
  client_id:      string
  client_assets:  ClientAsset[]
  deliverables:   ProjectDeliverable[]
  resources:      ProjectResource[]
}

type PageState = 'loading' | 'no-access' | 'not-found' | 'ready'

// ── Constants ─────────────────────────────────────────────────────────────────

const STATUS_LABELS: Record<string, string> = {
  planning:  'Planificando',
  active:    'Activo',
  paused:    'Pausado',
  review:    'En revisión',
  done:      'Completado',
  cancelled: 'Cancelado',
}

const STATUS_STYLES: Record<string, string> = {
  planning:  'text-slate-400  bg-slate-400/10   border-slate-400/20',
  active:    'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  paused:    'text-yellow-400 bg-yellow-400/10  border-yellow-400/20',
  review:    'text-sky-400    bg-sky-400/10     border-sky-400/20',
  done:      'text-violet-400 bg-violet-400/10  border-violet-400/20',
  cancelled: 'text-red-400/70 bg-red-400/10     border-red-400/20',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso: string | null) {
  if (!iso) return null
  return new Date(iso).toLocaleDateString('es-PE', {
    day: '2-digit', month: 'long', year: 'numeric',
  })
}

// ── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
      {children}
    </p>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">
      {children}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PortalProjectPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [project,    setProject]    = useState<Project | null>(null)
  const [diagnostic, setDiagnostic] = useState<Diagnostic | null>(null)
  const [checklist,  setChecklist]  = useState<ChecklistItem[]>([])
  const [state,      setState]      = useState<PageState>('loading')

  useEffect(() => { if (id) init(id) }, [id])

  async function init(projectId: string) {
    // 1. Sesión
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.replace('/'); return }

    // 2. Acceso activo
    const { data: accessData } = await supabase
      .from('client_access')
      .select('role, client_id')
      .eq('user_id', session.user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (!accessData) { setState('no-access'); return }
    if (accessData.role === 'admin') { router.replace('/dashboard'); return }

    // 3. Validar acceso según rol
    if (accessData.role === 'partner') {
      const { data: allowed } = await supabase
        .from('partner_projects')
        .select('project_id')
        .eq('user_id', session.user.id)
        .eq('project_id', projectId)
        .maybeSingle()
      if (!allowed) { setState('not-found'); return }
    }

    // Construir query base del proyecto (con o sin filtro client_id)
    const projectQuery = supabase
      .from('projects')
      .select(`
        id, name, project_status, progress,
        current_phase, current_task, next_step,
        start_date, due_date, results_date, client_id,
        project_client_assets ( id, label, is_received, sort_order, created_at ),
        project_deliverables   ( id, label, done,        sort_order, created_at )
      `)
      .eq('id', projectId)

    if (accessData.role !== 'partner') {
      projectQuery.eq('client_id', accessData.client_id)
    }

    // 4. Cargar todo en paralelo
    const [
      { data: projData, error: projErr },
      { data: diagData },
      { data: resourcesData },
      { data: checklistData },
    ] = await Promise.all([
      projectQuery.single(),
      supabase
        .from('project_diagnostics')
        .select('main_goal, primary_channel, main_bottleneck, next_step, status')
        .eq('project_id', projectId)
        .maybeSingle(),
      supabase
        .from('project_resources')
        .select('id, name, url, created_at')
        .eq('project_id', projectId)
        .order('created_at', { ascending: true }),
      supabase
        .from('project_checklist_items')
        .select('id, title, is_completed, sort_order, created_at')
        .eq('project_id', projectId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
    ])

    if (projErr || !projData) { setState('not-found'); return }

    const rawAssets = Array.isArray(projData.project_client_assets)
      ? projData.project_client_assets : []
    const rawDelivs = Array.isArray(projData.project_deliverables)
      ? projData.project_deliverables : []

    setProject({
      ...projData,
      client_id:    projData.client_id,
      client_assets: (rawAssets as ClientAsset[]).sort(
        (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
      ),
      deliverables: (rawDelivs as ProjectDeliverable[]).sort(
        (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
      ),
      resources: (resourcesData ?? []) as ProjectResource[],
    })
    setDiagnostic(diagData ?? null)
    setChecklist((checklistData ?? []) as ChecklistItem[])
    setState('ready')
  }

  // ── States ─────────────────────────────────────────────────────────────────

  if (state === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-slate-500 text-sm">Cargando proyecto…</p>
      </div>
    )
  }

  if (state === 'no-access') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-3 text-center">
        <p className="text-white font-medium">Sin acceso activo</p>
        <p className="text-sm text-slate-500">
          Contacta a Volkra Studio para activar tu acceso.
        </p>
      </div>
    )
  }

  if (state === 'not-found' || !project) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center">
        <p className="text-slate-400 text-sm">Proyecto no encontrado o sin acceso.</p>
        <Link
          href="/portal"
          className="text-xs text-slate-500 underline underline-offset-4 hover:text-white transition-colors"
        >
          Volver a mis proyectos
        </Link>
      </div>
    )
  }

  const statusCls = STATUS_STYLES[project.project_status] ?? STATUS_STYLES.planning
  const statusTxt = STATUS_LABELS[project.project_status] ?? project.project_status
  const hasDates  = project.start_date || project.due_date || project.results_date

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div>

      {/* Breadcrumb */}
      <div className="mb-8">
        <Link
          href="/portal"
          className="text-xs text-slate-500 hover:text-white transition-colors duration-150"
        >
          ← Mis proyectos
        </Link>
        <h1 className="text-2xl font-bold text-white mt-3 leading-tight">{project.name}</h1>
        <div className="mt-2 flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 border rounded-full
                            text-[10px] font-semibold px-2.5 py-0.5 ${statusCls}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0 opacity-70" />
            {statusTxt}
          </span>
          <Link
            href={`/portal/proyecto/${project.id}/ruta`}
            className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border
                       border-white/10 bg-white/[0.04] text-slate-400
                       hover:bg-white/[0.08] hover:text-white transition-all duration-150"
          >
            Ruta →
          </Link>
          <Link
            href={`/portal/proyecto/${project.id}/ofertas`}
            className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border
                       border-white/10 bg-white/[0.04] text-slate-400
                       hover:bg-white/[0.08] hover:text-white transition-all duration-150"
          >
            Ofertas →
          </Link>
        </div>
      </div>

      <div className="grid gap-5">

        {/* ── Operativo (fase, tarea, siguiente paso, progreso) ── */}
        <ProjectOperativeCard
          projectId={project.id}
          current_phase={project.current_phase}
          current_task={project.current_task}
          progress={project.progress}
          notes={null}
          next_step={project.next_step}
          restrictedMode={true}
        />

        {/* ── Grid: Activos + Entregables + Fechas + Recursos ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

          <ProjectClientAssetsCard
            projectId={project.id}
            initialAssets={project.client_assets}
          />

          <ProjectDeliverablesCard
            projectId={project.id}
            initialDeliverables={project.deliverables}
          />

          {/* Fechas (sin componente compartido) */}
          <Card>
            <SectionLabel>Fechas</SectionLabel>
            {!hasDates ? (
              <p className="text-sm text-slate-500 italic">Sin fechas registradas.</p>
            ) : (
              <div className="grid gap-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">Inicio</span>
                  <span className={`text-sm tabular-nums ${project.start_date ? 'text-slate-300' : 'text-slate-600 italic'}`}>
                    {formatDate(project.start_date) ?? '—'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">Objetivo de entrega</span>
                  <span className={`text-sm font-medium tabular-nums ${project.due_date ? 'text-slate-200' : 'text-slate-600 italic'}`}>
                    {formatDate(project.due_date) ?? '—'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">Primeros resultados</span>
                  <span className={`text-sm font-medium tabular-nums ${project.results_date ? 'text-slate-200' : 'text-slate-600 italic'}`}>
                    {formatDate(project.results_date) ?? '—'}
                  </span>
                </div>
              </div>
            )}
          </Card>

          <ProjectResourcesCard
            projectId={project.id}
            initialResources={project.resources}
          />

        </div>

        {/* ── Checklist compartido ── */}
        <ProjectChecklistCard
          projectId={project.id}
          initialItems={checklist}
        />

        {/* ── Diagnóstico (solo lectura) ── */}
        {diagnostic && (
          <Card>
            <div className="flex items-center justify-between">
              <SectionLabel>Diagnóstico del proyecto</SectionLabel>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border
                                ${diagnostic.status === 'completed'
                                  ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                                  : diagnostic.status === 'in_review'
                                    ? 'text-sky-400 bg-sky-400/10 border-sky-400/20'
                                    : 'text-slate-500 bg-transparent border-white/[0.1]'
                                }`}>
                {{
                  draft:     'Borrador',
                  in_review: 'En revisión',
                  completed: 'Completado',
                }[diagnostic.status] ?? diagnostic.status}
              </span>
            </div>

            {diagnostic.main_goal && (
              <div className="grid gap-0.5">
                <SectionLabel>Objetivo principal</SectionLabel>
                <p className="text-sm text-slate-300 leading-relaxed">{diagnostic.main_goal}</p>
              </div>
            )}

            {diagnostic.primary_channel && (
              <div className="grid gap-0.5">
                <SectionLabel>Canal principal</SectionLabel>
                <p className="text-sm text-slate-300">{diagnostic.primary_channel}</p>
              </div>
            )}

            {diagnostic.main_bottleneck && (
              <div className="grid gap-0.5">
                <SectionLabel>Principal cuello de botella</SectionLabel>
                <p className="text-sm text-slate-300 leading-relaxed">{diagnostic.main_bottleneck}</p>
              </div>
            )}

            {!diagnostic.main_goal && !diagnostic.primary_channel &&
             !diagnostic.main_bottleneck && (
              <p className="text-xs text-slate-500">El diagnóstico está en proceso.</p>
            )}
          </Card>
        )}

      </div>
    </div>
  )
}
