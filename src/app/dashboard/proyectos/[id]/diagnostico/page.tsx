'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

type ProjectBasic = {
  id:   string
  name: string
}

type ProjectDiagnostic = {
  id:               string
  project_id:       string
  status:           string
  // Negocio
  business_name:    string | null
  business_type:    string | null
  main_offer:       string | null
  main_goal:        string | null
  main_bottleneck:  string | null
  // Captación
  primary_channel:  string | null
  best_channel:     string | null
  uses_ads:         boolean
  uses_crm:         boolean
  // Ventas
  sales_process:    string | null
  response_time:    string | null
  top_objections:   string | null
  // Meta
  created_at:       string
  updated_at:       string
}

type EditDraft = {
  status:           string
  // Negocio
  business_name:    string
  business_type:    string
  main_offer:       string
  main_goal:        string
  main_bottleneck:  string
  // Captación
  primary_channel:  string
  best_channel:     string
  uses_ads:         boolean
  uses_crm:         boolean
  // Ventas
  sales_process:    string
  response_time:    string
  top_objections:   string
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

// ── Constants ──────────────────────────────────────────────────────────────

const SELECT_FIELDS = [
  'id', 'project_id', 'status',
  'business_name', 'business_type', 'main_offer', 'main_goal', 'main_bottleneck',
  'primary_channel', 'best_channel', 'uses_ads', 'uses_crm',
  'sales_process', 'response_time', 'top_objections',
  'created_at', 'updated_at',
].join(', ')

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'draft',     label: 'Borrador'    },
  { value: 'in_review', label: 'En revisión' },
  { value: 'completed', label: 'Completado'  },
]

const STATUS_STYLES: Record<string, string> = {
  draft:     'text-slate-400   bg-slate-400/10   border-slate-400/20',
  in_review: 'text-sky-400     bg-sky-400/10     border-sky-400/20',
  completed: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
}

function getStatusLabel(value: string) {
  return STATUS_OPTIONS.find(o => o.value === value)?.label ?? value
}

function buildDraft(diag: ProjectDiagnostic): EditDraft {
  return {
    status:          diag.status,
    business_name:   diag.business_name   ?? '',
    business_type:   diag.business_type   ?? '',
    main_offer:      diag.main_offer      ?? '',
    main_goal:       diag.main_goal       ?? '',
    main_bottleneck: diag.main_bottleneck ?? '',
    primary_channel: diag.primary_channel ?? '',
    best_channel:    diag.best_channel    ?? '',
    uses_ads:        diag.uses_ads,
    uses_crm:        diag.uses_crm,
    sales_process:   diag.sales_process   ?? '',
    response_time:   diag.response_time   ?? '',
    top_objections:  diag.top_objections  ?? '',
  }
}

// ── UI helpers ─────────────────────────────────────────────────────────────

const inputCls =
  'w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2 text-sm ' +
  'text-slate-200 placeholder:text-slate-600 outline-none ' +
  'focus:border-white/20 focus:bg-white/[0.05] transition-colors'

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
      {children}
    </p>
  )
}

function CardTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-500">
      {children}
    </p>
  )
}

function ReadField({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div className="grid gap-1">
      <SectionLabel>{label}</SectionLabel>
      <p className="text-sm text-slate-300 leading-relaxed">{value}</p>
    </div>
  )
}

function BoolBadge({ value }: { value: boolean }) {
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded border
      ${value
        ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
        : 'text-slate-500  bg-slate-400/10   border-slate-400/15'}`}>
      {value ? 'Sí' : 'No'}
    </span>
  )
}

function ReadBoolField({ label, value }: { label: string; value: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <SectionLabel>{label}</SectionLabel>
      <BoolBadge value={value} />
    </div>
  )
}

function EditTextField({
  label, name, value, onChange, multiline = false, rows = 3,
}: {
  label:    string
  name:     string
  value:    string
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  multiline?: boolean
  rows?:    number
}) {
  return (
    <div className="grid gap-1.5">
      <SectionLabel>{label}</SectionLabel>
      {multiline ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          rows={rows}
          className={`${inputCls} resize-none`}
        />
      ) : (
        <input type="text" name={name} value={value} onChange={onChange} className={inputCls} />
      )}
    </div>
  )
}

function EditBoolField({
  label, name, value, onChange,
}: {
  label:    string
  name:     string
  value:    boolean
  onChange: (name: string, val: boolean) => void
}) {
  return (
    <div className="grid gap-1.5">
      <SectionLabel>{label}</SectionLabel>
      <select
        value={value ? 'true' : 'false'}
        onChange={e => onChange(name, e.target.value === 'true')}
        className={`${inputCls} appearance-none cursor-pointer`}
      >
        <option value="false" className="bg-[#0d0d17] text-slate-200">No</option>
        <option value="true"  className="bg-[#0d0d17] text-slate-200">Sí</option>
      </select>
    </div>
  )
}

function EmptyCardHint() {
  return <p className="text-slate-700 text-xs">Sin datos aún.</p>
}

// ── Main component ─────────────────────────────────────────────────────────

export default function DiagnosticoPage() {
  const { id } = useParams<{ id: string }>()

  const [project,    setProject]    = useState<ProjectBasic | null>(null)
  const [diagnostic, setDiagnostic] = useState<ProjectDiagnostic | null>(null)
  const [loading,    setLoading]    = useState(true)
  const [notFound,   setNotFound]   = useState(false)

  const [editing,    setEditing]    = useState(false)
  const [creating,   setCreating]   = useState(false)
  const [draft,      setDraft]      = useState<EditDraft | null>(null)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (id) load(id)
    return () => { if (savedTimerRef.current) clearTimeout(savedTimerRef.current) }
  }, [id])

  // ── Data fetching ──

  async function load(projectId: string) {
    setLoading(true)

    const { data: proj, error: projErr } = await supabase
      .from('projects')
      .select('id, name')
      .eq('id', projectId)
      .single()

    if (projErr || !proj) { setLoading(false); setNotFound(true); return }
    setProject(proj)

    const { data: diag } = await supabase
      .from('project_diagnostics')
      .select(SELECT_FIELDS)
      .eq('project_id', projectId)
      .maybeSingle()

    setDiagnostic(diag ?? null)
    setLoading(false)
  }

  // ── Handlers ──

  async function handleCreate() {
    if (!project) return
    setCreating(true)
    const { data, error } = await supabase
      .from('project_diagnostics')
      .insert({ project_id: project.id, status: 'draft' })
      .select(SELECT_FIELDS)
      .single()
    setCreating(false)
    if (error || !data) return
    setDiagnostic(data as ProjectDiagnostic)
    setDraft(buildDraft(data as ProjectDiagnostic))
    setEditing(true)
  }

  function handleEdit() {
    if (!diagnostic) return
    setDraft(buildDraft(diagnostic))
    setSaveStatus('idle')
    setEditing(true)
  }

  function handleCancel() {
    setEditing(false)
    setDraft(null)
    setSaveStatus('idle')
  }

  function handleTextChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setDraft(prev => prev ? { ...prev, [name]: value } : prev)
  }

  function handleBoolChange(name: string, value: boolean) {
    setDraft(prev => prev ? { ...prev, [name]: value } : prev)
  }

  async function handleSave() {
    if (!diagnostic || !draft) return
    setSaveStatus('saving')

    const { data, error } = await supabase
      .from('project_diagnostics')
      .update({
        status:           draft.status,
        // Negocio
        business_name:    draft.business_name   || null,
        business_type:    draft.business_type   || null,
        main_offer:       draft.main_offer       || null,
        main_goal:        draft.main_goal        || null,
        main_bottleneck:  draft.main_bottleneck  || null,
        // Captación
        primary_channel:  draft.primary_channel  || null,
        best_channel:     draft.best_channel     || null,
        uses_ads:         draft.uses_ads,
        uses_crm:         draft.uses_crm,
        // Ventas
        sales_process:    draft.sales_process    || null,
        response_time:    draft.response_time    || null,
        top_objections:   draft.top_objections   || null,
        updated_at:       new Date().toISOString(),
      })
      .eq('id', diagnostic.id)
      .select(SELECT_FIELDS)
      .single()

    if (error || !data) { setSaveStatus('error'); return }

    setDiagnostic(data as ProjectDiagnostic)
    setEditing(false)
    setDraft(null)
    setSaveStatus('saved')
    savedTimerRef.current = setTimeout(() => setSaveStatus('idle'), 2500)
  }

  // ── Loading / error states ──

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-slate-500 text-sm">Cargando diagnóstico...</p>
      </div>
    )
  }

  if (notFound || !project) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <p className="text-slate-400 text-sm">Proyecto no encontrado.</p>
        <Link href="/dashboard/proyectos"
          className="text-xs text-slate-500 underline underline-offset-4 hover:text-white transition-colors">
          Volver a proyectos
        </Link>
      </div>
    )
  }

  const currentStatusCls = STATUS_STYLES[diagnostic?.status ?? ''] ?? STATUS_STYLES.draft

  // ── Render ──

  return (
    <div className="max-w-2xl mx-auto">

      {/* Breadcrumb */}
      <div className="mb-5">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">Panel</p>
        <h1 className="text-2xl font-bold text-white leading-tight">
          <Link href="/dashboard/proyectos"
            className="text-slate-500 font-normal hover:text-slate-300 transition-colors duration-150">
            Proyectos
          </Link>
          <span className="text-slate-700 mx-2 font-light select-none">/</span>
          <Link href={`/dashboard/proyectos/${project.id}`}
            className="text-slate-400 font-normal hover:text-slate-200 transition-colors duration-150">
            {project.name}
          </Link>
          <span className="text-slate-700 mx-2 font-light select-none">/</span>
          Diagnóstico
        </h1>
      </div>

      {/* Vistas hermanas */}
      <div className="flex items-center gap-1.5 mb-7">
        <Link
          href={`/dashboard/proyectos/${project.id}`}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                     bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                     transition-all duration-150"
        >
          Proyecto
        </Link>
        <span className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/15
                         bg-white/[0.08] text-white">
          Diagnóstico
        </span>
        <Link
          href={`/dashboard/proyectos/${project.id}/ruta`}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                     bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                     transition-all duration-150"
        >
          Ruta
        </Link>
        <Link
          href={`/dashboard/proyectos/${project.id}/ofertas`}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                     bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                     transition-all duration-150"
        >
          Ofertas
        </Link>
      </div>

      {/* ── Sin diagnóstico ── */}
      {!diagnostic && (
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-6 py-10
                        flex flex-col items-center gap-4">
          <p className="text-slate-400 text-sm">Aún no hay diagnóstico para este proyecto.</p>
          <button
            onClick={handleCreate}
            disabled={creating}
            className="text-xs font-semibold px-4 py-2 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white
                       disabled:opacity-40 transition-all duration-150"
          >
            {creating ? 'Creando…' : 'Crear diagnóstico'}
          </button>
        </div>
      )}

      {/* ── Con diagnóstico ── */}
      {diagnostic && (
        <div className="flex flex-col gap-5">

          {/* Cabecera: estado + acciones */}
          <div className="flex items-center justify-between">
            {!editing
              ? <span className={`border rounded-full text-xs font-semibold px-3 py-1 ${currentStatusCls}`}>
                  {getStatusLabel(diagnostic.status)}
                </span>
              : <div />
            }

            <div className="flex items-center gap-2">
              {saveStatus === 'saved' && (
                <span className="text-xs text-emerald-500 select-none">Guardado</span>
              )}
              {saveStatus === 'error' && (
                <span className="text-xs text-red-400 select-none">Error al guardar</span>
              )}
              {!editing ? (
                <button onClick={handleEdit}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                             bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                             transition-all duration-150">
                  Editar
                </button>
              ) : (
                <>
                  <button onClick={handleCancel} disabled={saveStatus === 'saving'}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                               bg-transparent text-slate-500 hover:text-slate-300
                               disabled:opacity-40 transition-all duration-150">
                    Cancelar
                  </button>
                  <button onClick={handleSave} disabled={saveStatus === 'saving'}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                               bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] hover:text-white
                               disabled:opacity-40 transition-all duration-150">
                    {saveStatus === 'saving' ? 'Guardando…' : 'Guardar'}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* ═══════════════════════════════════════
              Card 1 — Negocio
          ═══════════════════════════════════════ */}
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 grid gap-5">
            <CardTitle>Negocio</CardTitle>

            {!editing && (
              <>
                {/* Estado como campo de lectura cuando no editamos */}
                <div className="grid gap-1">
                  <SectionLabel>Estado</SectionLabel>
                  <span className={`self-start border rounded-full text-xs font-semibold px-3 py-1 ${currentStatusCls}`}>
                    {getStatusLabel(diagnostic.status)}
                  </span>
                </div>
                <ReadField label="Nombre del negocio"  value={diagnostic.business_name} />
                <ReadField label="Tipo de negocio"     value={diagnostic.business_type} />
                <ReadField label="Oferta principal"    value={diagnostic.main_offer} />
                <ReadField label="Objetivo principal"  value={diagnostic.main_goal} />
                <ReadField label="Principal cuello de botella" value={diagnostic.main_bottleneck} />
                {!diagnostic.business_name && !diagnostic.business_type &&
                 !diagnostic.main_offer && !diagnostic.main_goal && !diagnostic.main_bottleneck && (
                  <EmptyCardHint />
                )}
              </>
            )}

            {editing && draft && (
              <>
                <div className="grid gap-1.5">
                  <SectionLabel>Estado</SectionLabel>
                  <select name="status" value={draft.status} onChange={handleTextChange}
                    className={`${inputCls} appearance-none cursor-pointer`}>
                    {STATUS_OPTIONS.map(o => (
                      <option key={o.value} value={o.value} className="bg-[#0d0d17] text-slate-200">
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <EditTextField label="Nombre del negocio" name="business_name"
                  value={draft.business_name} onChange={handleTextChange} />
                <EditTextField label="Tipo de negocio"    name="business_type"
                  value={draft.business_type} onChange={handleTextChange} />
                <EditTextField label="Oferta principal"   name="main_offer"
                  value={draft.main_offer} onChange={handleTextChange} multiline />
                <EditTextField label="Objetivo principal" name="main_goal"
                  value={draft.main_goal} onChange={handleTextChange} multiline />
                <EditTextField label="Principal cuello de botella" name="main_bottleneck"
                  value={draft.main_bottleneck} onChange={handleTextChange} multiline />
              </>
            )}
          </div>

          {/* ═══════════════════════════════════════
              Card 2 — Captación
          ═══════════════════════════════════════ */}
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 grid gap-5">
            <CardTitle>Captación</CardTitle>

            {!editing && (
              <>
                <ReadField label="Canal principal"      value={diagnostic.primary_channel} />
                <ReadField label="Canal más efectivo"   value={diagnostic.best_channel} />
                <ReadBoolField label="Publicidad pagada (Ads)" value={diagnostic.uses_ads} />
                <ReadBoolField label="Usa CRM"                 value={diagnostic.uses_crm} />
                {!diagnostic.primary_channel && !diagnostic.best_channel &&
                 !diagnostic.uses_ads && !diagnostic.uses_crm && (
                  <EmptyCardHint />
                )}
              </>
            )}

            {editing && draft && (
              <>
                <EditTextField label="Canal principal"    name="primary_channel"
                  value={draft.primary_channel} onChange={handleTextChange} />
                <EditTextField label="Canal más efectivo" name="best_channel"
                  value={draft.best_channel} onChange={handleTextChange} />
                <EditBoolField label="Publicidad pagada (Ads)" name="uses_ads"
                  value={draft.uses_ads} onChange={handleBoolChange} />
                <EditBoolField label="Usa CRM" name="uses_crm"
                  value={draft.uses_crm} onChange={handleBoolChange} />
              </>
            )}
          </div>

          {/* ═══════════════════════════════════════
              Card 3 — Ventas
          ═══════════════════════════════════════ */}
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 grid gap-5">
            <CardTitle>Ventas</CardTitle>

            {!editing && (
              <>
                <ReadField label="Proceso de ventas"       value={diagnostic.sales_process} />
                <ReadField label="Tiempo de respuesta"     value={diagnostic.response_time} />
                <ReadField label="Principales objeciones"  value={diagnostic.top_objections} />
                {!diagnostic.sales_process && !diagnostic.response_time &&
                 !diagnostic.top_objections && (
                  <EmptyCardHint />
                )}
              </>
            )}

            {editing && draft && (
              <>
                <EditTextField label="Proceso de ventas"      name="sales_process"
                  value={draft.sales_process} onChange={handleTextChange} multiline />
                <EditTextField label="Tiempo de respuesta"    name="response_time"
                  value={draft.response_time} onChange={handleTextChange} />
                <EditTextField label="Principales objeciones" name="top_objections"
                  value={draft.top_objections} onChange={handleTextChange} multiline rows={4} />
              </>
            )}
          </div>

        </div>
      )}

    </div>
  )
}
