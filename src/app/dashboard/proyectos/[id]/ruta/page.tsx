'use client'

import ProjectNextStepsCard, {
  type NextStep,
} from '@/components/dashboard/projects/project-next-steps-card'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

type ProjectMeta = {
  id:   string
  name: string
}

export default function ProjectRutaPage() {
  const { id }  = useParams<{ id: string }>()
  const router  = useRouter()

  const [meta,     setMeta]     = useState<ProjectMeta | null>(null)
  const [items,    setItems]    = useState<NextStep[]>([])
  const [loading,  setLoading]  = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => { if (id) load(id) }, [id])

  async function load(projectId: string) {
    setLoading(true)

    const [{ data: projData, error }, { data: stepsData }] = await Promise.all([
      supabase
        .from('projects')
        .select('id, name')
        .eq('id', projectId)
        .single(),
      supabase
        .from('project_next_steps')
        .select('id, title, status, sort_order, completed_at, created_at')
        .eq('project_id', projectId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
    ])

    setLoading(false)
    if (error || !projData) { setNotFound(true); return }

    setMeta({ id: projData.id, name: projData.name })
    setItems((stepsData ?? []) as NextStep[])
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-slate-500 text-sm">Cargando...</p>
      </div>
    )
  }

  if (notFound || !meta) {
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

  return (
    <div className="max-w-2xl mx-auto">

      {/* Breadcrumb */}
      <div className="mb-5">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">
          Panel
        </p>
        <h1 className="text-2xl font-bold text-white leading-tight">
          <button
            onClick={() => router.push('/dashboard/proyectos')}
            className="text-slate-500 font-normal hover:text-slate-300 transition-colors duration-150"
          >
            Proyectos
          </button>
          <span className="text-slate-700 mx-2 font-light select-none">/</span>
          <button
            onClick={() => router.push(`/dashboard/proyectos/${meta.id}`)}
            className="text-slate-500 font-normal hover:text-slate-300 transition-colors duration-150"
          >
            {meta.name}
          </button>
          <span className="text-slate-700 mx-2 font-light select-none">/</span>
          Ruta
        </h1>
      </div>

      {/* Volver al proyecto + vistas hermanas */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
        <Link
          href={`/dashboard/proyectos/${meta.id}`}
          className="text-xs text-slate-500 hover:text-slate-300 transition-colors duration-150"
        >
          ← Volver al proyecto
        </Link>

        <div className="flex items-center gap-1.5">
          <Link
            href={`/dashboard/proyectos/${meta.id}`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                       transition-all duration-150"
          >
            Proyecto
          </Link>
          <Link
            href={`/dashboard/proyectos/${meta.id}/diagnostico`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                       transition-all duration-150"
          >
            Diagnóstico
          </Link>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/15
                           bg-white/[0.08] text-white">
            Ruta
          </span>
          <Link
            href={`/dashboard/proyectos/${meta.id}/ofertas`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                       transition-all duration-150"
          >
            Ofertas
          </Link>
        </div>
      </div>

      <ProjectNextStepsCard
        projectId={meta.id}
        initialItems={items}
      />

    </div>
  )
}
