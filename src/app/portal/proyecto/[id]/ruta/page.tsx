'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import ProjectNextStepsCard, { type NextStep } from '@/components/dashboard/projects/project-next-steps-card'

// ── Types ─────────────────────────────────────────────────────────────────────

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

    // Validar acceso según rol
    if (accessData.role === 'partner') {
      const { data: allowed } = await supabase
        .from('partner_projects')
        .select('project_id')
        .eq('user_id', session.user.id)
        .eq('project_id', projectId)
        .maybeSingle()
      if (!allowed) { setState('not-found'); return }
    }

    // Construir query del proyecto (partner no filtra por client_id)
    const projectQuery = supabase
      .from('projects')
      .select('id, name')
      .eq('id', projectId)

    if (accessData.role !== 'partner') {
      projectQuery.eq('client_id', accessData.client_id)
    }

    const [
      { data: projData, error: projErr },
      { data: stepsData },
    ] = await Promise.all([
      projectQuery.single(),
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
          Contacta a Volkra Studio para activar tu acceso.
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

      <ProjectNextStepsCard
        projectId={meta.id}
        initialItems={nextSteps}
        restrictedMode={true}
      />

    </div>
  )
}
