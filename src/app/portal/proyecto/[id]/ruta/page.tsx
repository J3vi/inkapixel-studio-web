'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// ── Types ─────────────────────────────────────────────────────────────────────

type NextStep = {
  id:           string
  title:        string
  status:       'queued' | 'active' | 'completed'
  sort_order:   number
  completed_at: string | null
  created_at:   string
}

type ProjectMeta = {
  id:   string
  name: string
}

type PageState = 'loading' | 'no-access' | 'not-found' | 'ready'

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PortalProjectRutaPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()

  const [meta,      setMeta]      = useState<ProjectMeta | null>(null)
  const [nextSteps, setNextSteps] = useState<NextStep[]>([])
  const [state,     setState]     = useState<PageState>('loading')
  const [expanded,  setExpanded]  = useState(false)

  useEffect(() => { if (id) init(id) }, [id])

  async function init(projectId: string) {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.replace('/'); return }

    const { data: accessData } = await supabase
      .from('client_access')
      .select('role, client_id')
      .eq('user_id', session.user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (!accessData) { setState('no-access'); return }
    if (accessData.role === 'admin') { router.replace('/dashboard'); return }

    const clientId = accessData.client_id

    const [
      { data: projData, error: projErr },
      { data: stepsData },
    ] = await Promise.all([
      supabase
        .from('projects')
        .select('id, name')
        .eq('id', projectId)
        .eq('client_id', clientId)
        .single(),
      supabase
        .from('project_next_steps')
        .select('id, title, status, sort_order, completed_at, created_at')
        .eq('project_id', projectId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
    ])

    if (projErr || !projData) { setState('not-found'); return }

    setMeta({ id: projData.id, name: projData.name })
    setNextSteps((stepsData ?? []) as NextStep[])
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
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-3 text-center">
        <p className="text-white font-medium">Sin acceso activo</p>
        <p className="text-sm text-slate-500">
          Contacta a InkaPixel Studio para activar tu acceso.
        </p>
      </div>
    )
  }

  if (state === 'not-found' || !meta) {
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

  // ── Derived ────────────────────────────────────────────────────────────────

  const nsActive    = nextSteps.find(i => i.status === 'active') ?? null
  const nsQueued    = nextSteps
    .filter(i => i.status === 'queued')
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
  const nsCompleted = nextSteps
    .filter(i => i.status === 'completed')
    .sort((a, b) => (b.completed_at ?? b.created_at).localeCompare(a.completed_at ?? a.created_at))
  const nsNextStep  = nsQueued[0] ?? null
  const nsFuture    = nsQueued.slice(1)
  const nsHasMore   = nsFuture.length > 0 || nsCompleted.length > 0
  const isEmpty     = !nsActive && nsQueued.length === 0 && nsCompleted.length === 0

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div>

      {/* Breadcrumb */}
      <div className="mb-8">
        <Link
          href={`/portal/proyecto/${meta.id}`}
          className="text-xs text-slate-500 hover:text-white transition-colors duration-150"
        >
          ← {meta.name}
        </Link>
        <h1 className="text-2xl font-bold text-white mt-3 leading-tight">
          Ruta de próximos pasos
        </h1>
      </div>

      {isEmpty ? (
        <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-8 text-center">
          <p className="text-sm text-slate-500">Sin pasos registrados todavía.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.09] bg-white/[0.03] px-5 py-5 grid gap-4">

          {/* Prioridad actual */}
          <div className="grid gap-1.5">
            <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
              Prioridad actual
            </p>
            {nsActive ? (
              <div className="flex items-start gap-3">
                <span className="shrink-0 mt-[3px] h-2 w-2 rounded-full bg-sky-400/70" />
                <span className="flex-1 min-w-0 text-sm text-slate-200 leading-snug break-words">
                  {nsActive.title}
                </span>
              </div>
            ) : (
              <p className="text-sm text-slate-500 pl-3.5">Sin paso activo.</p>
            )}
          </div>

          {/* Siguiente paso */}
          <div className="grid gap-1.5">
            <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
              Siguiente paso
            </p>
            {nsNextStep ? (
              <div className="flex items-start gap-3">
                <span className="shrink-0 mt-[3px] h-2 w-2 rounded-full bg-white/20" />
                <span className="flex-1 min-w-0 text-sm text-slate-400 leading-snug break-words">
                  {nsNextStep.title}
                </span>
              </div>
            ) : (
              <p className="text-sm text-slate-500 pl-3.5">Cola vacía.</p>
            )}
          </div>

          {/* Ver más */}
          {nsHasMore && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="self-start flex items-center gap-1.5 text-xs text-slate-500
                         hover:text-slate-300 transition-colors duration-150"
            >
              <svg
                width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
              {expanded ? 'Ver menos' : 'Ver más'}
            </button>
          )}

          {/* Cola futura + historial */}
          {expanded && (
            <div className="grid gap-4 border-t border-white/[0.07] pt-4">

              {nsFuture.length > 0 && (
                <div className="grid gap-1.5">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
                    Cola futura
                  </p>
                  <div className="grid gap-1">
                    {nsFuture.map(item => (
                      <div key={item.id} className="flex items-start gap-2.5 py-0.5">
                        <span className="shrink-0 mt-[5px] h-1.5 w-1.5 rounded-full bg-white/15" />
                        <span className="flex-1 min-w-0 text-sm text-slate-500 leading-snug break-words">
                          {item.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {nsCompleted.length > 0 && (
                <div className="grid gap-1.5">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
                    Historial
                  </p>
                  <div className="grid gap-1">
                    {nsCompleted.map(item => (
                      <div key={item.id} className="flex items-start gap-2.5 py-0.5">
                        <svg width="11" height="11" viewBox="0 0 9 9" fill="none" stroke="currentColor"
                             strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                             className="shrink-0 mt-[3px] text-emerald-500/50">
                          <polyline points="1.5 4.5 3.5 6.5 7.5 2.5" />
                        </svg>
                        <span className="flex-1 min-w-0 text-sm text-slate-600 line-through leading-snug break-words">
                          {item.title}
                        </span>
                        {item.completed_at && (
                          <span className="shrink-0 text-[10px] text-slate-700 tabular-nums">
                            {new Date(item.completed_at).toLocaleDateString('es-PE', {
                              day: '2-digit', month: 'short',
                            })}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      )}

    </div>
  )
}
