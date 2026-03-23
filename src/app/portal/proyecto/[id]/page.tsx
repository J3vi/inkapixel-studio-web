'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// ── Types ─────────────────────────────────────────────────────────────────────

type Asset = {
  id:          string
  label:       string
  is_received: boolean
  sort_order:  number
  created_at:  string
}

type Deliverable = {
  id:         string
  label:      string
  done:       boolean
  sort_order: number
  created_at: string
}

type Resource = {
  id:   string
  name: string
  url:  string
}

type ChecklistItem = {
  id:           string
  title:        string
  is_completed: boolean
  sort_order:   number
  created_at:   string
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
  client_assets:  Asset[]
  deliverables:   Deliverable[]
  resources:      Resource[]
}

type PageState = 'loading' | 'no-access' | 'not-found' | 'ready'

// ── Constants ─────────────────────────────────────────────────────────────────

const PHASES = [
  'Diagnóstico',
  'Recolección de activos',
  'Estrategia y estructura',
  'Implementación',
  'Revisión y ajustes',
  'Seguimiento y optimización',
]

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

function truncateUrl(url: string, max = 48): string {
  try {
    const { host, pathname } = new URL(url)
    const full = host + pathname
    return full.length > max ? full.slice(0, max) + '…' : full
  } catch {
    return url.length > max ? url.slice(0, max) + '…' : url
  }
}

// ── Sub-components (read-only) ────────────────────────────────────────────────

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

  // Checklist: add only
  const [newTitle, setNewTitle] = useState('')
  const [adding,   setAdding]   = useState(false)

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

    const clientId = accessData.client_id

    // 3. Cargar todo en paralelo
    const [
      { data: projData, error: projErr },
      { data: diagData },
      { data: resourcesData },
      { data: checklistData },
    ] = await Promise.all([
      supabase
        .from('projects')
        .select(`
          id, name, project_status, progress,
          current_phase, current_task, next_step,
          start_date, due_date, results_date, client_id,
          project_client_assets ( id, label, is_received, sort_order, created_at ),
          project_deliverables   ( id, label, done,        sort_order, created_at )
        `)
        .eq('id', projectId)
        .eq('client_id', clientId)   // filtro de seguridad
        .single(),
      supabase
        .from('project_diagnostics')
        .select('main_goal, primary_channel, main_bottleneck, next_step, status')
        .eq('project_id', projectId)
        .maybeSingle(),
      supabase
        .from('project_resources')
        .select('id, name, url')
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
      client_assets: (rawAssets as Asset[]).sort(
        (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
      ),
      deliverables: (rawDelivs as Deliverable[]).sort(
        (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
      ),
      resources: (resourcesData ?? []) as Resource[],
    })
    setDiagnostic(diagData ?? null)
    setChecklist((checklistData ?? []) as ChecklistItem[])
    setState('ready')
  }

  async function handleAddChecklist() {
    if (!project) return
    const title = newTitle.trim()
    if (!title) return
    setAdding(true)
    const maxOrder = checklist.length > 0
      ? Math.max(...checklist.map(i => i.sort_order ?? 0))
      : -1
    const { data, error } = await supabase
      .from('project_checklist_items')
      .insert({
        project_id:   project.id,
        title,
        is_completed: false,
        sort_order:   maxOrder + 1,
      })
      .select('id, title, is_completed, sort_order, created_at')
      .single()
    setAdding(false)
    if (error || !data) return
    setChecklist(prev => [...prev, data as ChecklistItem])
    setNewTitle('')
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
          Contacta a InkaPixel Studio para activar tu acceso.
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

  const statusCls  = STATUS_STYLES[project.project_status] ?? STATUS_STYLES.planning
  const statusTxt  = STATUS_LABELS[project.project_status] ?? project.project_status
  const phaseIdx   = project.current_phase ? PHASES.indexOf(project.current_phase) : -1
  const hasDates   = project.start_date || project.due_date || project.results_date
  const assetsRecv = project.client_assets.filter(a => a.is_received).length
  const delivDone  = project.deliverables.filter(d => d.done).length
  const checkDone  = checklist.filter(i => i.is_completed).length

  // Solo mostrar la card de estado si hay al menos un campo con valor
  const hasStatusInfo = project.current_task || project.next_step || diagnostic?.main_bottleneck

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
        </div>
      </div>

      <div className="grid gap-5">

        {/* ── Estado actual ── */}
        {hasStatusInfo && (
          <Card>
            <SectionLabel>Estado actual</SectionLabel>

            {project.current_task && (
              <div className="grid gap-0.5">
                <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
                  Qué se está haciendo
                </p>
                <p className="text-sm text-slate-200 leading-relaxed">{project.current_task}</p>
              </div>
            )}

            {project.next_step && (
              <div className="grid gap-0.5">
                <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
                  Siguiente paso
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">{project.next_step}</p>
              </div>
            )}

            {diagnostic?.main_bottleneck && (
              <div className="grid gap-0.5">
                <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
                  Cuello de botella
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {diagnostic.main_bottleneck}
                </p>
              </div>
            )}
          </Card>
        )}

        {/* ── Fase + Progreso ── */}
        <Card>
          <div className="flex items-center justify-between">
            <SectionLabel>Progreso del proyecto</SectionLabel>
            <span className="text-xs font-semibold text-slate-300 tabular-nums">{project.progress}%</span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${project.progress}%`,
                background: project.progress === 100
                  ? 'rgb(167 139 250 / 0.7)'
                  : 'rgb(148 163 184 / 0.4)',
              }}
            />
          </div>

          {project.current_phase && (
            <div className="grid gap-0.5">
              <SectionLabel>Fase actual</SectionLabel>
              <p className="text-sm text-slate-200">
                {phaseIdx >= 0 && (
                  <span className="text-slate-600 mr-1.5">{phaseIdx + 1}/{PHASES.length}</span>
                )}
                {project.current_phase}
              </p>
            </div>
          )}
        </Card>

        {/* ── Grid: Activos + Entregables + Fechas + Recursos ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

          {/* Activos pendientes */}
          <Card>
            <div className="flex items-center justify-between">
              <SectionLabel>Activos pendientes</SectionLabel>
              {project.client_assets.length > 0 && (
                <span className="text-[10px] text-slate-500 tabular-nums">
                  {assetsRecv}/{project.client_assets.length}
                </span>
              )}
            </div>

            {project.client_assets.length === 0 ? (
              <p className="text-sm text-slate-500">Sin activos registrados.</p>
            ) : (
              <div className="grid gap-1.5">
                {project.client_assets.map(a => (
                  <div key={a.id} className="flex items-start gap-2.5">
                    <span className={`shrink-0 mt-0.5 h-4 w-4 rounded border flex items-center justify-center
                                      ${a.is_received
                                        ? 'bg-emerald-500/25 border-emerald-500/40'
                                        : 'border-white/20'
                                      }`}>
                      {a.is_received && (
                        <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor"
                             strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                             className="text-emerald-400">
                          <polyline points="1.5 4.5 3.5 6.5 7.5 2.5" />
                        </svg>
                      )}
                    </span>
                    <span className={`flex-1 min-w-0 text-sm leading-snug break-words
                                      ${a.is_received ? 'line-through text-slate-600' : 'text-slate-200'}`}>
                      {a.label}
                    </span>
                    <span className={`shrink-0 text-[9px] font-semibold tracking-wide uppercase
                                      px-2 py-0.5 rounded-full border
                                      ${a.is_received
                                        ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                                        : 'text-slate-500 bg-transparent border-white/[0.1]'
                                      }`}>
                      {a.is_received ? 'Recibido' : 'Pendiente'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Entregables */}
          <Card>
            <div className="flex items-center justify-between">
              <SectionLabel>Entregables</SectionLabel>
              {project.deliverables.length > 0 && (
                <span className="text-[10px] text-slate-500 tabular-nums">
                  {delivDone}/{project.deliverables.length}
                </span>
              )}
            </div>

            {project.deliverables.length === 0 ? (
              <p className="text-sm text-slate-500">Sin entregables registrados.</p>
            ) : (
              <div className="grid gap-1.5">
                {project.deliverables.map(d => (
                  <div key={d.id} className="flex items-start gap-2.5">
                    <span className={`shrink-0 mt-0.5 h-4 w-4 rounded border flex items-center justify-center
                                      ${d.done
                                        ? 'bg-violet-500/25 border-violet-500/40'
                                        : 'border-white/20'
                                      }`}>
                      {d.done && (
                        <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor"
                             strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                             className="text-violet-300">
                          <polyline points="1.5 4.5 3.5 6.5 7.5 2.5" />
                        </svg>
                      )}
                    </span>
                    <span className={`flex-1 min-w-0 text-sm leading-snug break-words
                                      ${d.done ? 'line-through text-slate-600' : 'text-slate-200'}`}>
                      {d.label}
                    </span>
                    <span className={`shrink-0 text-[9px] font-semibold tracking-wide uppercase
                                      px-2 py-0.5 rounded-full border
                                      ${d.done
                                        ? 'text-violet-400 bg-violet-400/10 border-violet-400/20'
                                        : 'text-slate-500 bg-transparent border-white/[0.1]'
                                      }`}>
                      {d.done ? 'Completado' : 'Pendiente'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Fechas */}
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

          {/* Recursos */}
          <Card>
            <SectionLabel>Recursos del proyecto</SectionLabel>
            {project.resources.length === 0 ? (
              <p className="text-sm text-slate-500">Sin recursos compartidos.</p>
            ) : (
              <div className="grid gap-2">
                {project.resources.map(r => (
                  <div key={r.id} className="flex items-center gap-2.5 min-w-0">
                    <div className="flex-1 min-w-0 grid gap-0.5">
                      <span className="text-sm text-slate-200 truncate">{r.name}</span>
                      <span className="text-xs text-slate-500 truncate font-mono">
                        {truncateUrl(r.url)}
                      </span>
                    </div>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg border
                                 border-white/10 bg-white/[0.04] text-slate-400
                                 hover:bg-white/[0.08] hover:text-white transition-all duration-150"
                    >
                      Abrir ↗
                    </a>
                  </div>
                ))}
              </div>
            )}
          </Card>

        </div>

        {/* ── Checklist compartido ── */}
        <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-3">

          <div className="flex items-center justify-between">
            <SectionLabel>Checklist compartido</SectionLabel>
            {checklist.length > 0 && (
              <span className="text-[10px] text-slate-500 tabular-nums">
                {checkDone}/{checklist.length}
              </span>
            )}
          </div>

          {checklist.length === 0 && (
            <p className="text-sm text-slate-500">Sin tareas registradas.</p>
          )}

          {checklist.length > 0 && (
            <div className="grid gap-1">
              {checklist.map(item => (
                <div key={item.id} className="flex items-start gap-2.5 py-1">
                  {/* Indicador visual — no interactivo */}
                  <span className={`shrink-0 mt-0.5 h-4 w-4 rounded border flex items-center justify-center
                                    ${item.is_completed
                                      ? 'bg-emerald-500/20 border-emerald-500/40'
                                      : 'border-white/20'
                                    }`}>
                    {item.is_completed && (
                      <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor"
                           strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                           className="text-emerald-400">
                        <polyline points="1.5 4.5 3.5 6.5 7.5 2.5" />
                      </svg>
                    )}
                  </span>

                  <span className={`flex-1 min-w-0 text-sm line-clamp-2 break-words
                                    ${item.is_completed ? 'line-through text-slate-600' : 'text-slate-200'}`}>
                    {item.title}
                  </span>

                  <span className={`shrink-0 text-[9px] font-semibold tracking-wide uppercase
                                    px-2 py-0.5 rounded-full border
                                    ${item.is_completed
                                      ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                                      : 'text-slate-500 bg-transparent border-white/[0.1]'
                                    }`}>
                    {item.is_completed ? 'Hecho' : 'Pendiente'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Agregar ítem — única acción permitida al cliente */}
          <div className="flex items-center gap-2 pt-1 border-t border-white/[0.07]">
            <input
              type="text"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddChecklist() }}
              placeholder="Agregar punto al checklist…"
              disabled={adding}
              className="flex-1 rounded-lg border border-white/[0.15] bg-white/[0.06]
                         px-3 py-1.5 text-sm text-white placeholder:text-slate-500
                         outline-none focus:border-slate-400 transition-colors disabled:opacity-50"
            />
            <button
              onClick={handleAddChecklist}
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

        </div>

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
