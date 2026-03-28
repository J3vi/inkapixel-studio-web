'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

type Client = {
  id:               string
  created_at:       string
  business_name:    string
  contact_name:     string
  email:            string
  phone:            string | null
  country:          string | null
  client_status:    string
  services:         string[] | null
  notes:            string | null
  image_url:        string | null
  source_request_id: string | null
}

type Deliverable = {
  id:         string
  label:      string
  done:       boolean
  sort_order: number
}

type Project = {
  id:                   string
  created_at:           string
  client_id:            string
  name:                 string
  description:          string | null
  project_status:       string
  progress:             number
  current_task:         string | null
  current_phase:        string | null
  next_step:            string | null
  start_date:           string | null
  due_date:             string | null
  results_date:         string | null
  notes:                string | null
  offer_type:           string | null
  offer_plan:           string | null
  contracted_phase:     number | null
  offer_price:          number | null
  external_costs:       number | null
  project_deliverables: Deliverable[]
}

type ClientStatus  = 'active' | 'inactive' | 'paused' | 'churned'
type ProjectStatus = 'planning' | 'active' | 'paused' | 'review' | 'done' | 'cancelled'

// ── Constants ──────────────────────────────────────────────────────────────

const CLIENT_STATUSES: ClientStatus[]   = ['active', 'inactive', 'paused', 'churned']
const PROJECT_STATUSES: ProjectStatus[] = ['planning', 'active', 'paused', 'review', 'done', 'cancelled']

const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  active:   'Activo',
  inactive: 'Inactivo',
  paused:   'Pausado',
  churned:  'Perdido',
}

const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning:  'Planificando',
  active:    'Activo',
  paused:    'Pausado',
  review:    'En revisión',
  done:      'Completado',
  cancelled: 'Cancelado',
}

const CLIENT_STATUS_STYLES: Record<ClientStatus, string> = {
  active:   'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  inactive: 'text-slate-400  bg-slate-400/10   border-slate-400/20',
  paused:   'text-yellow-400 bg-yellow-400/10  border-yellow-400/20',
  churned:  'text-red-400/70 bg-red-400/10     border-red-400/20',
}

const CLIENT_STATUS_ACCENT: Record<ClientStatus, string> = {
  active:   'bg-emerald-400/50',
  inactive: 'bg-slate-500/30',
  paused:   'bg-yellow-400/40',
  churned:  'bg-red-400/30',
}

const CLIENT_STATUS_DOT: Record<ClientStatus, string> = {
  active:   'bg-emerald-400',
  inactive: 'bg-slate-500',
  paused:   'bg-yellow-400',
  churned:  'bg-red-400/70',
}

const PHASES = [
  'Diagnóstico',
  'Recolección de activos',
  'Estrategia y estructura',
  'Implementación',
  'Revisión y ajustes',
  'Seguimiento y optimización',
]

const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  planning:  'text-slate-400  bg-slate-400/10   border-slate-400/20',
  active:    'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  paused:    'text-yellow-400 bg-yellow-400/10  border-yellow-400/20',
  review:    'text-sky-400    bg-sky-400/10     border-sky-400/20',
  done:      'text-violet-400 bg-violet-400/10  border-violet-400/20',
  cancelled: 'text-red-400/70 bg-red-400/10     border-red-400/20',
}

// ── Form defaults ──────────────────────────────────────────────────────────

const EMPTY_CLIENT_FORM = {
  business_name: '',
  contact_name:  '',
  email:         '',
  phone:         '',
  country:       '',
  client_status: 'active' as ClientStatus,
  services:      '',
  notes:         '',
  image_url:     '',
}

const EMPTY_PROJECT_FORM = {
  name:             '',
  description:      '',
  offer_type:       '',
  offer_plan:       '' as '' | 'base' | 'premium',
  contracted_phase: '',
  offer_price:      '',
  project_status:   'planning' as ProjectStatus,
  start_date:       '',
  due_date:         '',
  client_id:        '',
}

// ── Helper components ──────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-PE', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div className="grid gap-0.5">
      <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">{label}</p>
      <p className="text-sm text-slate-200 leading-relaxed">{value}</p>
    </div>
  )
}

function ServiceTags({ services }: { services: string[] | null }) {
  if (!services?.length) return <span className="text-slate-600 text-xs">—</span>
  return (
    <div className="flex flex-wrap gap-1">
      {services.map(s => (
        <span key={s} className="px-1.5 py-0.5 rounded text-[10px] font-medium
                                  bg-white/[0.06] text-slate-300 border border-white/[0.08]">
          {s}
        </span>
      ))}
    </div>
  )
}

function ClientAvatar({
  url, name, size = 'md',
}: {
  url:   string | null
  name:  string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const dim = size === 'sm'
    ? 'h-7 w-7 text-[10px]'
    : size === 'xl'
      ? 'h-14 w-14 text-base'
      : size === 'lg'
        ? 'h-11 w-11 text-sm'
        : 'h-12 w-12 text-sm'

  if (url) {
    return (
      <img
        src={url}
        alt={name}
        className={`${dim} rounded-full object-cover border border-white/[0.10] shrink-0`}
      />
    )
  }
  return (
    <div className={`${dim} rounded-full bg-white/[0.06] border border-white/[0.10]
                     flex items-center justify-center font-semibold text-slate-400 shrink-0`}>
      {initials}
    </div>
  )
}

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

function DeliverablesList({
  projectId,
  deliverables,
  onToggle,
  onAdd,
  onDelete,
}: {
  projectId:    string
  deliverables: Deliverable[]
  onToggle:     (projectId: string, delivId: string, done: boolean) => void
  onAdd:        (projectId: string, label: string) => void
  onDelete:     (projectId: string, delivId: string) => void
}) {
  const [input, setInput] = useState('')
  const [adding, setAdding] = useState(false)

  function submit() {
    const label = input.trim()
    if (!label) { setAdding(false); return }
    onAdd(projectId, label)
    setInput('')
    setAdding(false)
  }

  return (
    <div className="grid gap-1">
      {deliverables.map(d => (
        <div key={d.id} className="flex items-center gap-2 group">
          <button
            onClick={() => onToggle(projectId, d.id, !d.done)}
            className={`shrink-0 h-3.5 w-3.5 rounded-sm border flex items-center justify-center
                        transition-colors duration-150
                        ${d.done
                          ? 'bg-violet-500/30 border-violet-500/40'
                          : 'border-white/[0.15] hover:border-white/30'
                        }`}
          >
            {d.done && (
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor"
                   strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-violet-300">
                <polyline points="1.5 4 3 5.5 6.5 2" />
              </svg>
            )}
          </button>
          <span className={`flex-1 min-w-0 text-[11px] truncate transition-colors duration-150
                            ${d.done ? 'line-through text-slate-600' : 'text-slate-300'}`}>
            {d.label}
          </span>
          <button
            onClick={() => onDelete(projectId, d.id)}
            className="shrink-0 text-slate-700 hover:text-red-400/70 transition-colors duration-150
                       opacity-0 group-hover:opacity-100"
            aria-label="Eliminar entregable"
          >
            <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor"
                 strokeWidth="1.6" strokeLinecap="round">
              <line x1="1" y1="1" x2="8" y2="8" /><line x1="8" y1="1" x2="1" y2="8" />
            </svg>
          </button>
        </div>
      ))}

      {adding ? (
        <input
          autoFocus
          type="text"
          placeholder="Nombre del entregable..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); submit() }
            if (e.key === 'Escape') { setAdding(false); setInput('') }
          }}
          onBlur={submit}
          className="mt-0.5 w-full rounded-lg border border-white/[0.10] bg-white/[0.03]
                     px-2 py-1 text-[11px] text-white placeholder-slate-600
                     outline-none focus:border-slate-500 transition-colors duration-150"
        />
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-600
                     hover:text-slate-400 transition-colors duration-150 w-fit"
        >
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor"
               strokeWidth="1.8" strokeLinecap="round">
            <line x1="4" y1="1" x2="4" y2="7" /><line x1="1" y1="4" x2="7" y2="4" />
          </svg>
          Agregar entregable
        </button>
      )}
    </div>
  )
}

function ProjectsSection({
  projects,
  loading,
  onNew,
  onEdit,
  onArchive,
  onDelete,
  onStatusChange,
  onDeliverableToggle,
  onDeliverableAdd,
  onDeliverableDelete,
}: {
  projects:             Project[]
  loading:              boolean
  onNew:                () => void
  onEdit:               (p: Project) => void
  onArchive:            (id: string) => void
  onDelete:             (id: string) => void
  onStatusChange:       (id: string, status: string) => void
  onDeliverableToggle:  (projectId: string, delivId: string, done: boolean) => void
  onDeliverableAdd:     (projectId: string, label: string) => void
  onDeliverableDelete:  (projectId: string, delivId: string) => void
}) {
  return (
    <div className="grid gap-3">

      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-500 min-w-0 truncate">Proyectos</p>
        <button
          onClick={onNew}
          className="shrink-0 flex items-center gap-1 text-[10px] font-semibold text-slate-500
                     hover:text-white transition-colors duration-150"
        >
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor"
               strokeWidth="1.8" strokeLinecap="round">
            <line x1="4.5" y1="1" x2="4.5" y2="8" />
            <line x1="1" y1="4.5" x2="8" y2="4.5" />
          </svg>
          Nuevo
        </button>
      </div>

      {loading && (
        <p className="text-[11px] text-slate-600">Cargando proyectos...</p>
      )}

      {!loading && projects.length === 0 && (
        <div className="rounded-xl border border-white/[0.05] bg-white/[0.01] px-3 py-4 text-center">
          <p className="text-[11px] text-slate-600">Sin proyectos aún.</p>
          <button
            onClick={onNew}
            className="mt-1.5 text-[10px] text-slate-500 underline underline-offset-2
                       hover:text-white transition-colors"
          >
            Agregar el primero
          </button>
        </div>
      )}

      {projects.map(p => (
        <div key={p.id}
             className="relative rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3 grid gap-2">

          {/* Badge de estado — esquina superior derecha */}
          <select
            value={p.project_status}
            onChange={e => onStatusChange(p.id, e.target.value)}
            className={`absolute top-2.5 right-2.5 border rounded-full text-[10px] font-semibold
                        px-2 py-0.5 outline-none cursor-pointer transition-all duration-150
                        appearance-none
                        ${PROJECT_STATUS_STYLES[p.project_status as ProjectStatus] ?? PROJECT_STATUS_STYLES.planning}`}
          >
            {PROJECT_STATUSES.map(s => (
              <option key={s} value={s} className="bg-[#0d0d17] text-slate-200">
                {PROJECT_STATUS_LABELS[s]}
              </option>
            ))}
          </select>

          {/* Nombre */}
          <p className="pr-14 text-[13px] font-semibold text-white leading-snug line-clamp-2">
            {p.name}
          </p>

          {/* Fase actual */}
          {p.current_phase && (
            <p className="text-[10px] text-slate-500 truncate">
              <span className="text-slate-600 mr-1">Fase:</span>{p.current_phase}
            </p>
          )}

          {/* Progreso */}
          <ProgressBar value={p.progress} />

          {/* % + tarea actual */}
          <p className="text-[10px] text-slate-500 truncate">
            <span className="text-slate-400 font-medium">{p.progress}%</span>
            {p.current_task ? ` · ${p.current_task}` : ''}
          </p>

          {/* Entregables */}
          <div className="pt-1 border-t border-white/[0.05] grid gap-1.5">
            <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Entregables</p>
            <DeliverablesList
              projectId={p.id}
              deliverables={p.project_deliverables}
              onToggle={onDeliverableToggle}
              onAdd={onDeliverableAdd}
              onDelete={onDeliverableDelete}
            />
          </div>

          {/* Siguiente paso + acciones */}
          <div className="flex items-center justify-between gap-2 pt-1">
            {p.next_step ? (
              <p className="min-w-0 text-[10px] text-slate-500 truncate">
                <span className="text-slate-600 mr-1">→</span>{p.next_step}
              </p>
            ) : (
              <span />
            )}
            <div className="shrink-0 flex items-center gap-0.5">
              {/* Archivar */}
              <button
                onClick={() => onArchive(p.id)}
                aria-label="Archivar proyecto"
                className="h-6 w-6 grid place-items-center rounded-md
                           text-slate-600 hover:text-slate-300 hover:bg-white/[0.06]
                           transition-all duration-150"
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="1.8"
                     strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="21 8 21 21 3 21 3 8" />
                  <rect x="1" y="3" width="22" height="5" />
                  <line x1="10" y1="12" x2="14" y2="12" />
                </svg>
              </button>
              {/* Eliminar */}
              <button
                onClick={() => onDelete(p.id)}
                aria-label="Eliminar proyecto"
                className="h-6 w-6 grid place-items-center rounded-md
                           text-slate-600 hover:text-red-400/70 hover:bg-red-400/[0.07]
                           transition-all duration-150"
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                     stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="1" y1="1" x2="9" y2="9" />
                  <line x1="9" y1="1" x2="1" y2="9" />
                </svg>
              </button>
            </div>
          </div>

        </div>
      ))}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────

export default function ClientesPage() {
  // Clients
  const [clients,        setClients]        = useState<Client[]>([])
  const [loadingData,    setLoadingData]    = useState(true)
  const [fetchError,     setFetchError]     = useState<string | null>(null)
  const [saveError,      setSaveError]      = useState<string | null>(null)
  const [selectedId,     setSelectedId]     = useState<string | null>(null)
  const [showModal,      setShowModal]      = useState(false)
  const [editingClient,  setEditingClient]  = useState<Client | null>(null)
  const [saving,         setSaving]         = useState(false)
  const [form,           setForm]           = useState(EMPTY_CLIENT_FORM)
  const [uploadingLogo,  setUploadingLogo]  = useState(false)
  const [uploadLogoErr,  setUploadLogoErr]  = useState<string | null>(null)

  // Projects
  const [projects,        setProjects]        = useState<Project[]>([])
  const [loadingProjects, setLoadingProjects] = useState(false)
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [editingProject,  setEditingProject]  = useState<Project | null>(null)
  const [savingProject,   setSavingProject]   = useState(false)
  const [projectForm,     setProjectForm]     = useState(EMPTY_PROJECT_FORM)
  const [projectError,    setProjectError]    = useState<string | null>(null)

  const errorTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const selected   = clients.find(c => c.id === selectedId) ?? null

  // ── Effects ──

  useEffect(() => {
    load()
    return () => { if (errorTimer.current) clearTimeout(errorTimer.current) }
  }, [])

  useEffect(() => {
    if (!selectedId) { setProjects([]); return }
    loadProjects(selectedId)
  }, [selectedId])

  useEffect(() => {
    if (!selectedId && !showModal && !showProjectModal) return
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (showProjectModal) { setShowProjectModal(false); return }
      setSelectedId(null)
      setShowModal(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selectedId, showModal, showProjectModal])

  // ── Data fetching ──

  async function load() {
    setLoadingData(true)
    setFetchError(null)
    const { data, error } = await supabase
      .from('clients')
      .select('id, created_at, business_name, contact_name, email, phone, country, client_status, services, notes, image_url, source_request_id')
      .eq('is_archived', false)
      .order('created_at', { ascending: false })
    setLoadingData(false)
    if (error) { setFetchError(`Error: ${error.message} (${error.code})`); return }
    setClients(data ?? [])
  }

  async function loadProjects(clientId: string) {
    setLoadingProjects(true)
    const { data, error } = await supabase
      .from('projects')
      .select('*, project_deliverables(id, label, done, sort_order)')
      .eq('client_id', clientId)
      .eq('is_archived', false)
      .order('created_at', { ascending: true })
    setLoadingProjects(false)
    if (!error) setProjects((data ?? []).map(p => ({
      ...p,
      project_deliverables: (p.project_deliverables ?? []).sort(
        (a: Deliverable, b: Deliverable) => a.sort_order - b.sort_order
      ),
    })))
  }

  // ── Handlers ──

  async function handleStatusChange(id: string, newStatus: string) {
    const prev = clients.find(c => c.id === id)?.client_status ?? 'active'
    setClients(cs => cs.map(c => c.id === id ? { ...c, client_status: newStatus } : c))
    const { error } = await supabase
      .from('clients').update({ client_status: newStatus }).eq('id', id)
    if (error) {
      setClients(cs => cs.map(c => c.id === id ? { ...c, client_status: prev } : c))
      showSaveError('No se pudo actualizar el estado.')
    }
  }

  async function handleProjectStatusChange(id: string, newStatus: string) {
    setProjects(ps => ps.map(p => p.id === id ? { ...p, project_status: newStatus } : p))
    await supabase.from('projects').update({ project_status: newStatus }).eq('id', id)
  }

  async function handleDeliverableToggle(projectId: string, delivId: string, done: boolean) {
    setProjects(ps => ps.map(p => p.id !== projectId ? p : {
      ...p,
      project_deliverables: p.project_deliverables.map(d =>
        d.id === delivId ? { ...d, done } : d
      ),
    }))
    await supabase.from('project_deliverables').update({ done }).eq('id', delivId)
  }

  async function handleDeliverableAdd(projectId: string, label: string) {
    const project = projects.find(p => p.id === projectId)
    const sort_order = (project?.project_deliverables.length ?? 0)
    const { data, error } = await supabase
      .from('project_deliverables')
      .insert({ project_id: projectId, label, done: false, sort_order })
      .select('id, label, done, sort_order')
      .single()
    if (error || !data) return
    setProjects(ps => ps.map(p => p.id !== projectId ? p : {
      ...p,
      project_deliverables: [...p.project_deliverables, data],
    }))
  }

  async function handleDeliverableDelete(projectId: string, delivId: string) {
    setProjects(ps => ps.map(p => p.id !== projectId ? p : {
      ...p,
      project_deliverables: p.project_deliverables.filter(d => d.id !== delivId),
    }))
    await supabase.from('project_deliverables').delete().eq('id', delivId)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaveError(null)
    const services = form.services.split(',').map(s => s.trim()).filter(Boolean)
    const payload = {
      business_name: form.business_name,
      contact_name:  form.contact_name,
      email:         form.email,
      phone:         form.phone      || null,
      country:       form.country    || null,
      client_status: form.client_status,
      services:      services.length ? services : null,
      notes:         form.notes      || null,
      image_url:     form.image_url  || null,
    }
    if (editingClient) {
      const { data, error } = await supabase
        .from('clients').update(payload).eq('id', editingClient.id)
        .select('id, created_at, business_name, contact_name, email, phone, country, client_status, services, notes, image_url, source_request_id')
        .single()
      setSaving(false)
      if (error) { showSaveError(`No se pudo guardar: ${error.message}`); return }
      if (data) {
        setClients(cs => cs.map(c => c.id === editingClient.id ? data : c))
      }
    } else {
      const { data, error } = await supabase
        .from('clients').insert(payload)
        .select('id, created_at, business_name, contact_name, email, phone, country, client_status, services, notes, image_url, source_request_id')
        .single()
      setSaving(false)
      if (error) { showSaveError(`No se pudo crear el cliente: ${error.message}`); return }
      setClients(cs => [data, ...cs])
      setSelectedId(data.id)
    }
    setShowModal(false)
    setEditingClient(null)
    setForm(EMPTY_CLIENT_FORM)
  }

  async function handleProjectSave(e: React.FormEvent) {
    e.preventDefault()
    setSavingProject(true)
    setProjectError(null)
    const payload = {
      name:             projectForm.name,
      description:      projectForm.description      || null,
      offer_type:       projectForm.offer_type        || null,
      offer_plan:       projectForm.offer_plan        || null,
      contracted_phase: projectForm.contracted_phase  ? parseInt(projectForm.contracted_phase)  : null,
      offer_price:      projectForm.offer_price       ? parseFloat(projectForm.offer_price)     : null,
      project_status:   projectForm.project_status,
      start_date:       projectForm.start_date        || null,
      due_date:         projectForm.due_date          || null,
    }
    if (editingProject) {
      const editPayload = {
        ...payload,
        client_id: projectForm.client_id || editingProject.client_id,
      }
      const { data, error } = await supabase
        .from('projects').update(editPayload).eq('id', editingProject.id)
        .select('*, project_deliverables(id, label, done, sort_order)').single()
      setSavingProject(false)
      if (error) { setProjectError(`Error: ${error.message} (${error.code})`); return }
      if (data) {
        if (editPayload.client_id !== editingProject.client_id) {
          setProjects(ps => ps.filter(p => p.id !== editingProject.id))
        } else {
          setProjects(ps => ps.map(p => p.id === editingProject.id ? data : p))
        }
        setShowProjectModal(false)
      }
    } else {
      const { data, error } = await supabase
        .from('projects').insert({ ...payload, client_id: selectedId! })
        .select('*, project_deliverables(id, label, done, sort_order)').single()
      setSavingProject(false)
      if (error) { setProjectError(`Error: ${error.message} (${error.code})`); return }
      if (data) {
        setProjects(ps => [...ps, { ...data, project_deliverables: data.project_deliverables ?? [] }])
        setShowProjectModal(false)
      }
    }
  }

  // ── Logo upload ──

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingLogo(true)
    setUploadLogoErr(null)
    const ext  = file.name.split('.').pop() ?? 'jpg'
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage
      .from('client-logos')
      .upload(path, file)
    setUploadingLogo(false)
    if (error) { setUploadLogoErr('No se pudo subir la imagen.'); return }
    const { data } = supabase.storage.from('client-logos').getPublicUrl(path)
    setForm(f => ({ ...f, image_url: data.publicUrl }))
  }

  // ── UI helpers ──

  // ── Placeholder actions (archive / delete) ──

  async function handleArchiveClient(id: string) {
    setClients(cs => cs.filter(c => c.id !== id))
    await supabase.from('clients').update({ is_archived: true }).eq('id', id)
  }

  function handleDeleteClient(_id: string) {
    // TODO: implementar lógica de eliminación de cliente
  }

  async function handleArchiveProject(id: string) {
    setProjects(ps => ps.filter(p => p.id !== id))
    await supabase.from('projects').update({ is_archived: true }).eq('id', id)
  }

  function handleDeleteProject(_id: string) {
    // TODO: implementar lógica de eliminación de proyecto
  }

  function showSaveError(msg: string) {
    if (errorTimer.current) clearTimeout(errorTimer.current)
    setSaveError(msg)
    errorTimer.current = setTimeout(() => setSaveError(null), 4000)
  }

  function openModal() {
    setEditingClient(null)
    setForm(EMPTY_CLIENT_FORM)
    setSaveError(null)
    setShowModal(true)
  }

  function openEditModal(client: Client) {
    setEditingClient(client)
    setForm({
      business_name: client.business_name,
      contact_name:  client.contact_name,
      email:         client.email,
      phone:         client.phone      ?? '',
      country:       client.country    ?? '',
      client_status: client.client_status as ClientStatus,
      services:      (client.services ?? []).join(', '),
      notes:         client.notes      ?? '',
      image_url:     client.image_url  ?? '',
    })
    setSaveError(null)
    setShowModal(true)
  }

  function openNewProject() {
    setEditingProject(null)
    setProjectForm(EMPTY_PROJECT_FORM)
    setProjectError(null)
    setShowProjectModal(true)
  }

  function openEditProject(p: Project) {
    setEditingProject(p)
    setProjectForm({
      name:             p.name,
      description:      p.description      ?? '',
      offer_type:       p.offer_type        ?? '',
      offer_plan:       (p.offer_plan as '' | 'base' | 'premium') ?? '',
      contracted_phase: p.contracted_phase  != null ? String(p.contracted_phase) : '',
      offer_price:      p.offer_price       != null ? String(p.offer_price)       : '',
      project_status:   p.project_status    as ProjectStatus,
      start_date:       p.start_date        ?? '',
      due_date:         p.due_date          ?? '',
      client_id:        p.client_id,
    })
    setProjectError(null)
    setShowProjectModal(true)
  }

  function field(key: keyof typeof EMPTY_CLIENT_FORM) {
    return {
      value: form[key] as string,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm(f => ({ ...f, [key]: e.target.value })),
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="flex gap-5 min-h-0">

      {/* ── Lista ── */}
      <div className="flex-1 min-w-0">

        {/* Header */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">Panel</p>
            <h1 className="text-2xl font-bold text-white">Clientes</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dashboard/clientes/archivados"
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
            <button
              onClick={openModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold
                         bg-white/[0.06] border border-white/[0.10] text-white
                         hover:bg-white/[0.10] hover:border-white/[0.18]
                         transition-colors duration-150"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round">
                <line x1="7" y1="1" x2="7" y2="13" />
                <line x1="1" y1="7" x2="13" y2="7" />
              </svg>
              Nuevo cliente
            </button>
          </div>
        </div>

        {saveError && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {saveError}
          </div>
        )}

        {loadingData && <p className="text-slate-500 text-sm">Cargando clientes...</p>}

        {fetchError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">
            {fetchError}
          </div>
        )}

        {!loadingData && !fetchError && clients.length === 0 && (
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-16 text-center">
            <p className="text-slate-500 text-sm">Aún no hay clientes registrados.</p>
            <button
              onClick={openModal}
              className="mt-4 text-xs text-slate-400 underline underline-offset-4 hover:text-white transition-colors"
            >
              Crear el primero
            </button>
          </div>
        )}

        {clients.length > 0 && (
          <>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,240px))] justify-center gap-4">
              {clients.map(c => {
                const isSelected = selectedId === c.id
                const status     = c.client_status as ClientStatus
                const cls        = CLIENT_STATUS_STYLES[status]  ?? CLIENT_STATUS_STYLES.inactive
                const accent     = CLIENT_STATUS_ACCENT[status]  ?? CLIENT_STATUS_ACCENT.inactive
                const dot        = CLIENT_STATUS_DOT[status]     ?? CLIENT_STATUS_DOT.inactive
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedId(prev => prev === c.id ? null : c.id)}
                    className={`group relative rounded-2xl border cursor-pointer
                                transition-all duration-150 overflow-hidden flex flex-col
                                min-h-[280px]
                                ${isSelected
                                  ? 'border-white/[0.18] bg-white/[0.055] shadow-[0_0_0_1px_rgba(255,255,255,0.04)]'
                                  : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12] hover:bg-white/[0.035]'
                                }`}
                  >
                    {/* ── Header identidad ── */}
                    <div className="relative flex items-center justify-center h-[112px]
                                    bg-white/[0.02] border-b border-white/[0.05]">

                      {/* Franja de estado */}
                      <div className={`absolute top-0 inset-x-0 h-[2px] ${accent}`} />

                      {/* Logo o iniciales */}
                      {c.image_url ? (
                        <img
                          src={c.image_url}
                          alt={c.business_name}
                          className="h-16 w-16 rounded-xl object-contain
                                     border border-white/[0.08] bg-white/[0.02]"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-xl bg-white/[0.05] border border-white/[0.08]
                                        flex items-center justify-center text-xl font-bold
                                        text-slate-400 tracking-tight select-none">
                          {c.business_name
                            .split(' ')
                            .filter(Boolean)
                            .map(w => w[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                      )}

                      {/* Badge de estado — esquina superior derecha */}
                      <span className={`absolute top-3 right-3 inline-flex items-center gap-1
                                        text-[9px] font-semibold tracking-wide uppercase
                                        px-1.5 py-0.5 rounded-full border ${cls}`}>
                        <span className={`w-1 h-1 rounded-full shrink-0 ${dot}`} />
                        {CLIENT_STATUS_LABELS[status]}
                      </span>
                    </div>

                    {/* ── Cuerpo ── */}
                    <div className="flex-1 px-4 py-5 flex flex-col gap-2.5">
                      <h3 className="text-[14px] font-bold text-white leading-snug line-clamp-2">
                        {c.business_name}
                      </h3>
                      <p className="text-[11px] text-slate-400 truncate">{c.contact_name}</p>
                      {c.country && (
                        <p className="text-[11px] text-slate-600 truncate">{c.country}</p>
                      )}
                      {c.services?.length ? (
                        <div className="mt-auto pt-3">
                          <ServiceTags services={c.services} />
                        </div>
                      ) : null}
                    </div>

                    {/* ── Footer ── */}
                    <div className="px-4 py-3 border-t border-white/[0.04]
                                    flex items-center justify-between">
                      <span className="text-[10px] text-slate-600">{formatDate(c.created_at)}</span>
                      <div className="flex items-center gap-0.5">
                        {/* Archivar */}
                        <button
                          onClick={e => { e.stopPropagation(); handleArchiveClient(c.id) }}
                          aria-label="Archivar cliente"
                          className="h-6 w-6 grid place-items-center rounded-md
                                     text-slate-600 hover:text-slate-300 hover:bg-white/[0.07]
                                     transition-all duration-150"
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                               stroke="currentColor" strokeWidth="1.8"
                               strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="21 8 21 21 3 21 3 8" />
                            <rect x="1" y="3" width="22" height="5" />
                            <line x1="10" y1="12" x2="14" y2="12" />
                          </svg>
                        </button>
                        {/* Eliminar */}
                        <button
                          onClick={e => { e.stopPropagation(); handleDeleteClient(c.id) }}
                          aria-label="Eliminar cliente"
                          className="h-6 w-6 grid place-items-center rounded-md
                                     text-slate-600 hover:text-red-400/70 hover:bg-red-400/[0.07]
                                     transition-all duration-150"
                        >
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                               stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                            <line x1="1" y1="1" x2="9" y2="9" />
                            <line x1="9" y1="1" x2="1" y2="9" />
                          </svg>
                        </button>
                        {/* Editar */}
                        <button
                          onClick={e => { e.stopPropagation(); openEditModal(c) }}
                          aria-label="Editar cliente"
                          className="h-6 w-6 grid place-items-center rounded-md
                                     text-slate-500 hover:text-slate-200 hover:bg-white/[0.07]
                                     transition-all duration-150"
                        >
                          <svg width="11" height="11" viewBox="0 0 11 11" fill="none"
                               stroke="currentColor" strokeWidth="1.5"
                               strokeLinecap="round" strokeLinejoin="round">
                            <path d="M8 1.5l1.5 1.5L3 9.5H1.5V8L8 1.5z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                  </div>
                )
              })}
            </div>

            <p className="mt-4 text-xs text-slate-700">
              {clients.length} cliente{clients.length !== 1 ? 's' : ''} registrado{clients.length !== 1 ? 's' : ''}
            </p>
          </>
        )}
      </div>

      {/* ── Panel de detalle — desktop ── */}
      {selected && (
        <aside className="hidden md:flex flex-col w-80 shrink-0 rounded-2xl border border-white/[0.08]
                          bg-[#0d0d17] overflow-hidden">

          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">Detalle</p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => openEditModal(selected)}
                aria-label="Editar cliente"
                className="grid h-6 w-6 place-items-center rounded-md text-slate-500
                           hover:text-white hover:bg-white/5 transition-colors duration-150"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
              <button
                onClick={() => setSelectedId(null)}
                aria-label="Cerrar detalle"
                className="grid h-6 w-6 place-items-center rounded-md text-slate-500
                           hover:text-white hover:bg-white/5 transition-colors duration-150"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"
                     strokeWidth="1.8" strokeLinecap="round">
                  <line x1="1" y1="1" x2="11" y2="11" /><line x1="11" y1="1" x2="1" y2="11" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">

            <div className="flex items-center gap-3">
              <ClientAvatar url={selected.image_url} name={selected.business_name} size="md" />
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white leading-snug mb-0.5 truncate">{selected.business_name}</h2>
                <p className="text-xs text-slate-500">{formatDate(selected.created_at)}</p>
              </div>
            </div>

            <div className="grid gap-1.5">
              <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Estado</p>
              <select
                value={selected.client_status}
                onChange={e => handleStatusChange(selected.id, e.target.value)}
                className={`self-start border rounded-full text-[11px] font-semibold px-2.5 py-0.5 outline-none
                            cursor-pointer transition-all duration-150 appearance-none
                            ${CLIENT_STATUS_STYLES[selected.client_status as ClientStatus] ?? CLIENT_STATUS_STYLES.inactive}`}
              >
                {CLIENT_STATUSES.map(s => (
                  <option key={s} value={s} className="bg-[#0d0d17] text-slate-200">
                    {CLIENT_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>

            <div className="h-px bg-white/[0.05]" />

            <div className="flex flex-col gap-4">
              <DetailRow label="Contacto"  value={selected.contact_name} />
              <DetailRow label="Email"     value={selected.email} />
              <DetailRow label="Teléfono"  value={selected.phone} />
              <DetailRow label="País"      value={selected.country} />
            </div>

            {selected.services?.length ? (
              <>
                <div className="h-px bg-white/[0.05]" />
                <div className="grid gap-1.5">
                  <p className="text-[10px] font-semibold tracking-widests uppercase text-slate-600">Servicios</p>
                  <ServiceTags services={selected.services} />
                </div>
              </>
            ) : null}

            {selected.notes && (
              <>
                <div className="h-px bg-white/[0.05]" />
                <div className="grid gap-0.5">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Notas</p>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{selected.notes}</p>
                </div>
              </>
            )}

            {selected.source_request_id && (
              <>
                <div className="h-px bg-white/[0.05]" />
                <div className="grid gap-0.5">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Origen</p>
                  <p className="text-[11px] text-slate-500 font-mono break-all">{selected.source_request_id}</p>
                </div>
              </>
            )}

            <div className="h-px bg-white/[0.05]" />

            <ProjectsSection
              projects={projects}
              loading={loadingProjects}
              onNew={openNewProject}
              onEdit={openEditProject}
              onArchive={handleArchiveProject}
              onDelete={handleDeleteProject}
              onStatusChange={handleProjectStatusChange}
              onDeliverableToggle={handleDeliverableToggle}
              onDeliverableAdd={handleDeliverableAdd}
              onDeliverableDelete={handleDeliverableDelete}
            />

          </div>
        </aside>
      )}

      {/* ── Panel detalle — mobile overlay ── */}
      {selected && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedId(null)}
          />
          <div className="relative mt-auto w-full max-h-[85vh] rounded-t-2xl border-t border-white/[0.08]
                          bg-[#0d0d17] overflow-y-auto">

            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]
                            sticky top-0 bg-[#0d0d17]">
              <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">Detalle</p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(selected)}
                  aria-label="Editar cliente"
                  className="grid h-6 w-6 place-items-center rounded-md text-slate-500 hover:text-white hover:bg-white/5"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button
                  onClick={() => setSelectedId(null)}
                  className="grid h-6 w-6 place-items-center rounded-md text-slate-500 hover:text-white hover:bg-white/5"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"
                       strokeWidth="1.8" strokeLinecap="round">
                    <line x1="1" y1="1" x2="11" y2="11" /><line x1="11" y1="1" x2="1" y2="11" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="px-5 py-5 flex flex-col gap-5">

              <div className="flex items-center gap-3">
                <ClientAvatar url={selected.image_url} name={selected.business_name} size="md" />
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-white mb-0.5 truncate">{selected.business_name}</h2>
                  <p className="text-xs text-slate-500">{formatDate(selected.created_at)}</p>
                </div>
              </div>

              <div className="grid gap-1.5">
                <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Estado</p>
                <select
                  value={selected.client_status}
                  onChange={e => handleStatusChange(selected.id, e.target.value)}
                  className={`self-start border rounded-full text-[11px] font-semibold px-2.5 py-0.5 outline-none
                              cursor-pointer transition-all duration-150 appearance-none
                              ${CLIENT_STATUS_STYLES[selected.client_status as ClientStatus] ?? CLIENT_STATUS_STYLES.inactive}`}
                >
                  {CLIENT_STATUSES.map(s => (
                    <option key={s} value={s} className="bg-[#0d0d17] text-slate-200">
                      {CLIENT_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="h-px bg-white/[0.05]" />

              <div className="flex flex-col gap-4">
                <DetailRow label="Contacto"  value={selected.contact_name} />
                <DetailRow label="Email"     value={selected.email} />
                <DetailRow label="Teléfono"  value={selected.phone} />
                <DetailRow label="País"      value={selected.country} />
              </div>

              {selected.services?.length ? (
                <>
                  <div className="h-px bg-white/[0.05]" />
                  <div className="grid gap-1.5">
                    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Servicios</p>
                    <ServiceTags services={selected.services} />
                  </div>
                </>
              ) : null}

              {selected.notes && (
                <>
                  <div className="h-px bg-white/[0.05]" />
                  <div className="grid gap-0.5">
                    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Notas</p>
                    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{selected.notes}</p>
                  </div>
                </>
              )}

              <div className="h-px bg-white/[0.05]" />

              <ProjectsSection
                projects={projects}
                loading={loadingProjects}
                onNew={openNewProject}
                onEdit={openEditProject}
                onArchive={handleArchiveProject}
                onDelete={handleDeleteProject}
                onStatusChange={handleProjectStatusChange}
                onDeliverableToggle={handleDeliverableToggle}
                onDeliverableAdd={handleDeliverableAdd}
                onDeliverableDelete={handleDeliverableDelete}
              />

              <div className="pb-4" />
            </div>
          </div>
        </div>
      )}

      {/* ── Modal crear cliente ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl
                          border border-white/[0.10] bg-[#0d0d17] shadow-2xl">

            <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]
                            sticky top-0 bg-[#0d0d17]">
              <div>
                <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">Clientes</p>
                <h2 className="text-base font-bold text-white mt-0.5">
                  {editingClient ? 'Editar cliente' : 'Nuevo cliente'}
                </h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="grid h-7 w-7 place-items-center rounded-md text-slate-500
                           hover:text-white hover:bg-white/5 transition-colors duration-150"
              >
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor"
                     strokeWidth="1.8" strokeLinecap="round">
                  <line x1="1" y1="1" x2="12" y2="12" /><line x1="12" y1="1" x2="1" y2="12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSave} className="px-6 py-6 grid grid-cols-2 gap-x-5 gap-y-5">

              <div className="col-span-2 md:col-span-1 grid gap-1.5">
                <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                  Empresa / Proyecto <span className="text-red-400">*</span>
                </label>
                <input required type="text" placeholder="Acme Studio" {...field('business_name')}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                             px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                             outline-none focus:border-slate-500 transition-colors duration-150" />
              </div>

              <div className="col-span-2 md:col-span-1 grid gap-1.5">
                <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                  Nombre de contacto <span className="text-red-400">*</span>
                </label>
                <input required type="text" placeholder="María García" {...field('contact_name')}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                             px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                             outline-none focus:border-slate-500 transition-colors duration-150" />
              </div>

              <div className="col-span-2 md:col-span-1 grid gap-1.5">
                <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                  Email <span className="text-red-400">*</span>
                </label>
                <input required type="email" placeholder="maria@acme.com" {...field('email')}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                             px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                             outline-none focus:border-slate-500 transition-colors duration-150" />
              </div>

              <div className="col-span-2 md:col-span-1 grid gap-1.5">
                <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">Teléfono</label>
                <input type="tel" placeholder="+51 999 000 111" {...field('phone')}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                             px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                             outline-none focus:border-slate-500 transition-colors duration-150" />
              </div>

              <div className="col-span-2 md:col-span-1 grid gap-1.5">
                <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">País</label>
                <input type="text" placeholder="Perú" {...field('country')}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                             px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                             outline-none focus:border-slate-500 transition-colors duration-150" />
              </div>

              <div className="col-span-2 md:col-span-1 grid gap-1.5">
                <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">Estado</label>
                <select {...field('client_status')}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                             px-3.5 py-2.5 text-sm text-white outline-none
                             focus:border-slate-500 transition-colors duration-150">
                  {CLIENT_STATUSES.map(s => (
                    <option key={s} value={s} className="bg-[#0d0d17]">{CLIENT_STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </div>

              {/* Logo / imagen */}
              <div className="col-span-2 grid gap-1.5">
                <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                  Logo / imagen
                </label>
                <div className="flex items-start gap-3">
                  <ClientAvatar url={form.image_url || null} name={form.business_name || '?'} size="md" />
                  <div className="flex-1 grid gap-2">
                    <label className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border
                                       cursor-pointer transition-colors duration-150
                                       ${uploadingLogo
                                         ? 'border-white/[0.06] bg-white/[0.01] cursor-not-allowed opacity-60'
                                         : 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/[0.14]'
                                       }`}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                           strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                           className="shrink-0 text-slate-500">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span className="text-sm text-slate-400">
                        {uploadingLogo ? 'Subiendo...' : 'Subir archivo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingLogo}
                        onChange={handleLogoUpload}
                        className="sr-only"
                      />
                    </label>
                    {uploadLogoErr && (
                      <p className="text-[11px] text-red-400">{uploadLogoErr}</p>
                    )}
                    <input
                      type="url"
                      placeholder="o pega una URL..."
                      {...field('image_url')}
                      className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                 px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                                 outline-none focus:border-slate-500 transition-colors duration-150"
                    />
                  </div>
                </div>
              </div>

              <div className="col-span-2 grid gap-1.5">
                <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                  Servicios <span className="text-slate-600 normal-case font-normal">(separados por coma)</span>
                </label>
                <input type="text" placeholder="web, branding, social" {...field('services')}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                             px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                             outline-none focus:border-slate-500 transition-colors duration-150" />
              </div>

              <div className="col-span-2 grid gap-1.5">
                <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">Notas internas</label>
                <textarea rows={3} placeholder="Observaciones, contexto del cliente..." {...field('notes')}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                             px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                             outline-none focus:border-slate-500 resize-none transition-colors duration-150" />
              </div>

              {saveError && (
                <div className="col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  {saveError}
                </div>
              )}

              <div className="col-span-2 flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white
                             hover:bg-white/[0.05] transition-colors duration-150">
                  Cancelar
                </button>
                <button type="submit" disabled={saving}
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white
                             bg-white/[0.08] border border-white/[0.12]
                             hover:bg-white/[0.13] hover:border-white/[0.20]
                             disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150">
                  {saving ? 'Guardando...' : editingClient ? 'Guardar cambios' : 'Crear cliente'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ── Modal proyecto (crear / editar) ── */}
      {showProjectModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowProjectModal(false)}
          />
          <div className="relative w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl
                          border border-white/[0.10] bg-[#0d0d17] shadow-2xl">

            <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]
                            sticky top-0 bg-[#0d0d17]">
              <div>
                <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                  {selected?.business_name}
                </p>
                <h2 className="text-base font-bold text-white mt-0.5">
                  {editingProject ? 'Editar proyecto' : 'Nuevo proyecto'}
                </h2>
              </div>
              <button
                onClick={() => setShowProjectModal(false)}
                className="grid h-7 w-7 place-items-center rounded-md text-slate-500
                           hover:text-white hover:bg-white/5 transition-colors duration-150"
              >
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor"
                     strokeWidth="1.8" strokeLinecap="round">
                  <line x1="1" y1="1" x2="12" y2="12" /><line x1="12" y1="1" x2="1" y2="12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleProjectSave} className="px-6 py-5 flex flex-col gap-5">

              {/* ── Datos base ── */}
              <div className="grid gap-3.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">
                  Datos base
                </p>
                <div className="grid gap-1.5">
                  <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                    Nombre <span className="text-red-400">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Web principal, Branding..."
                    value={projectForm.name}
                    onChange={e => setProjectForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                               px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                               outline-none focus:border-slate-500 transition-colors duration-150"
                  />
                </div>
                <div className="grid gap-1.5">
                  <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                    Descripción
                  </label>
                  <input
                    type="text"
                    placeholder="Breve descripción del proyecto..."
                    value={projectForm.description}
                    onChange={e => setProjectForm(f => ({ ...f, description: e.target.value }))}
                    className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                               px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                               outline-none focus:border-slate-500 transition-colors duration-150"
                  />
                </div>
                {editingProject && (
                  <div className="grid gap-1.5">
                    <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                      Cliente asignado
                    </label>
                    <select
                      value={projectForm.client_id}
                      onChange={e => setProjectForm(f => ({ ...f, client_id: e.target.value }))}
                      className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                 px-3.5 py-2.5 text-sm text-white
                                 outline-none focus:border-slate-500 transition-colors duration-150
                                 appearance-none cursor-pointer"
                    >
                      {clients.map(c => (
                        <option key={c.id} value={c.id} className="bg-[#0d0d17] text-slate-200">
                          {c.business_name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="border-t border-white/[0.05]" />

              {/* ── Oferta / contratación ── */}
              <div className="grid gap-3.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">
                  Oferta / contratación
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-1.5">
                    <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                      Tipo de servicio
                    </label>
                    <input
                      type="text"
                      placeholder="Web, Branding, SEO..."
                      value={projectForm.offer_type}
                      onChange={e => setProjectForm(f => ({ ...f, offer_type: e.target.value }))}
                      className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                 px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                                 outline-none focus:border-slate-500 transition-colors duration-150"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                      Plan
                    </label>
                    <select
                      value={projectForm.offer_plan}
                      onChange={e => setProjectForm(f => ({ ...f, offer_plan: e.target.value as '' | 'base' | 'premium' }))}
                      className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                 px-3 py-2.5 text-sm text-white outline-none
                                 focus:border-slate-500 transition-colors duration-150"
                    >
                      <option value="" className="bg-[#0d0d17] text-slate-500">— Sin plan —</option>
                      <option value="base"    className="bg-[#0d0d17] text-white">Base</option>
                      <option value="premium" className="bg-[#0d0d17] text-white">Premium</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-1.5">
                    <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                      Fase contratada
                    </label>
                    <select
                      value={projectForm.contracted_phase}
                      onChange={e => setProjectForm(f => ({ ...f, contracted_phase: e.target.value }))}
                      className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                 px-3 py-2.5 text-sm text-white outline-none
                                 focus:border-slate-500 transition-colors duration-150"
                    >
                      <option value="" className="bg-[#0d0d17] text-slate-500">— Sin definir —</option>
                      {PHASES.map((ph, i) => (
                        <option key={ph} value={String(i + 1)} className="bg-[#0d0d17] text-white">
                          {i + 1}. {ph}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-1.5">
                    <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                      Precio acordado
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={projectForm.offer_price}
                      onChange={e => setProjectForm(f => ({ ...f, offer_price: e.target.value }))}
                      className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                 px-3.5 py-2.5 text-sm text-white placeholder-slate-600
                                 outline-none focus:border-slate-500 transition-colors duration-150"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/[0.05]" />

              {/* ── Estado y fechas ── */}
              <div className="grid gap-3.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">
                  Estado y fechas
                </p>
                <div className="grid gap-1.5">
                  <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                    Estado
                  </label>
                  <select
                    value={projectForm.project_status}
                    onChange={e => setProjectForm(f => ({ ...f, project_status: e.target.value as ProjectStatus }))}
                    className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                               px-3 py-2.5 text-sm text-white outline-none
                               focus:border-slate-500 transition-colors duration-150"
                  >
                    {PROJECT_STATUSES.map(s => (
                      <option key={s} value={s} className="bg-[#0d0d17]">{PROJECT_STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-1.5">
                    <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                      Inicio
                    </label>
                    <input
                      type="date"
                      value={projectForm.start_date}
                      onChange={e => setProjectForm(f => ({ ...f, start_date: e.target.value }))}
                      className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                 px-3 py-2.5 text-sm text-white outline-none
                                 focus:border-slate-500 transition-colors duration-150"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
                      Obj. de entrega
                    </label>
                    <input
                      type="date"
                      value={projectForm.due_date}
                      onChange={e => setProjectForm(f => ({ ...f, due_date: e.target.value }))}
                      className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03]
                                 px-3 py-2.5 text-sm text-white outline-none
                                 focus:border-slate-500 transition-colors duration-150"
                    />
                  </div>
                </div>
              </div>

              {projectError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  {projectError}
                </div>
              )}

              {/* Acciones */}
              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white
                             hover:bg-white/[0.05] transition-colors duration-150"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white
                             bg-white/[0.08] border border-white/[0.12]
                             hover:bg-white/[0.13] hover:border-white/[0.20]
                             disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
                >
                  {savingProject ? 'Guardando...' : editingProject ? 'Guardar cambios' : 'Crear proyecto'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}
