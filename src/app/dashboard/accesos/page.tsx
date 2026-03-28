'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// ─── Types ────────────────────────────────────────────────────────────────────

type ClientAccess = {
  id: string
  user_id: string
  client_id: string | null   // null cuando role = 'admin' o 'partner'
  role: 'admin' | 'client' | 'partner'
  is_active: boolean
  notes: string | null
  created_at: string
  // joined
  client_business_name: string | null
  user_email: string
}

type Client = {
  id: string
  business_name: string
}

type ProjectOption = {
  id:          string
  name:        string
  client_name: string | null
}

type PartnerAssignment = {
  id:           string
  project_id:   string
  project_name: string
  client_name:  string | null
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AccesosPage() {
  const [accesses,   setAccesses]   = useState<ClientAccess[]>([])
  const [clients,    setClients]    = useState<Client[]>([])
  const [loading,    setLoading]    = useState(true)
  const [saving,     setSaving]     = useState(false)
  const [error,      setError]      = useState<string | null>(null)
  const [showForm,   setShowForm]   = useState(false)
  const [editingId,      setEditingId]      = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  // ── Create form state
  const [formEmail,    setFormEmail]    = useState('')
  const [formClientId, setFormClientId] = useState('')
  const [formRole,     setFormRole]     = useState<'admin' | 'client' | 'partner'>('client')
  const [formNotes,    setFormNotes]    = useState('')

  // ── Edit form state (populated when editingId changes)
  const [editRole,     setEditRole]     = useState<'admin' | 'client' | 'partner'>('client')
  const [editClientId, setEditClientId] = useState<string>('')
  const [editNotes,    setEditNotes]    = useState('')
  const [editActive,   setEditActive]   = useState(true)

  // ── Partner project assignment state
  const [allProjects,        setAllProjects]        = useState<ProjectOption[]>([])
  const [partnerAssignments, setPartnerAssignments] = useState<PartnerAssignment[]>([])
  const [assigningProjectId, setAssigningProjectId] = useState('')
  const [assigningProject,   setAssigningProject]   = useState(false)

  // ── Load ──────────────────────────────────────────────────────────────────

  async function loadData() {
    setLoading(true)
    setError(null)

    const { data: accessData, error: accessErr } = await supabase
      .from('client_access')
      .select(`
        id, user_id, user_email, client_id, role, is_active, notes, created_at,
        clients ( business_name )
      `)
      .order('created_at', { ascending: false })

    if (accessErr) { setError(accessErr.message); setLoading(false); return }

    const { data: clientData, error: clientErr } = await supabase
      .from('clients')
      .select('id, business_name')
      .eq('client_status', 'active')
      .order('business_name')

    if (clientErr) { setError(clientErr.message); setLoading(false); return }

    const mapped: ClientAccess[] = (accessData ?? []).map((row: any) => ({
      id:                   row.id,
      user_id:              row.user_id,
      client_id:            row.client_id ?? null,
      role:                 row.role,
      is_active:            row.is_active,
      notes:                row.notes,
      created_at:           row.created_at,
      client_business_name: row.clients?.business_name ?? null,
      user_email:           row.user_email ?? '',
    }))

    const { data: projectData } = await supabase
      .from('projects')
      .select('id, name, clients(business_name)')
      .eq('is_archived', false)
      .order('name')

    setAccesses(mapped)
    setClients(clientData ?? [])
    setAllProjects(
      (projectData ?? []).map((p: any) => ({
        id:          p.id,
        name:        p.name,
        client_name: p.clients?.business_name ?? null,
      }))
    )
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  // ── Create ─────────────────────────────────────────────────────────────────

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!formEmail.trim()) return
    if (formRole === 'client' && !formClientId) return
    setSaving(true)
    setError(null)

    const { data: userId, error: userErr } = await supabase
      .rpc('get_user_id_by_email', { p_email: formEmail.trim().toLowerCase() })

    if (userErr || !userId) {
      setError(
        'No se encontró un usuario con ese email. ' +
        'Primero crea el usuario en Supabase Auth, luego vincúlalo aquí.'
      )
      setSaving(false)
      return
    }

    const { error: insertErr } = await supabase
      .from('client_access')
      .insert({
        user_id:    userId,
        user_email: formEmail.trim().toLowerCase(),
        client_id:  formRole === 'client' ? formClientId : null,
        role:       formRole,
        notes:      formNotes.trim() || null,
      })

    if (insertErr) { setError(insertErr.message); setSaving(false); return }

    setFormEmail(''); setFormClientId(''); setFormRole('client'); setFormNotes('')
    setShowForm(false)
    setSaving(false)
    loadData()
  }

  // ── Delete ─────────────────────────────────────────────────────────────────

  async function handleDelete(id: string) {
    const { error } = await supabase
      .from('client_access')
      .delete()
      .eq('id', id)

    if (error) { setError(error.message); return }

    setConfirmDeleteId(null)
    setEditingId(null)
    setAccesses(prev => prev.filter(a => a.id !== id))
  }

  // ── Edit ───────────────────────────────────────────────────────────────────

  async function openEdit(access: ClientAccess) {
    if (editingId === access.id) { setEditingId(null); setPartnerAssignments([]); return }
    setEditingId(access.id)
    setEditRole(access.role)
    setEditClientId(access.client_id ?? '')
    setEditNotes(access.notes ?? '')
    setEditActive(access.is_active)
    setAssigningProjectId('')
    if (access.role === 'partner') {
      await loadPartnerAssignments(access.user_id)
    } else {
      setPartnerAssignments([])
    }
  }

  async function loadPartnerAssignments(userId: string) {
    const { data } = await supabase
      .from('partner_projects')
      .select('id, project_id, projects(name, clients(business_name))')
      .eq('user_id', userId)
    setPartnerAssignments(
      (data ?? []).map((row: any) => ({
        id:           row.id,
        project_id:   row.project_id,
        project_name: row.projects?.name ?? '',
        client_name:  row.projects?.clients?.business_name ?? null,
      }))
    )
  }

  async function handleAssignProject(userId: string) {
    if (!assigningProjectId) return
    setAssigningProject(true)
    const { data: sessionData } = await supabase.auth.getSession()
    const assignedBy = sessionData.session?.user.id ?? null
    const { data, error } = await supabase
      .from('partner_projects')
      .insert({ user_id: userId, project_id: assigningProjectId, assigned_by: assignedBy })
      .select('id, project_id, projects(name, clients(business_name))')
      .single()
    setAssigningProject(false)
    if (error) { setError(error.message); return }
    if (data) {
      setPartnerAssignments(prev => [...prev, {
        id:           data.id,
        project_id:   data.project_id,
        project_name: (data as any).projects?.name ?? '',
        client_name:  (data as any).projects?.clients?.business_name ?? null,
      }])
      setAssigningProjectId('')
    }
  }

  async function handleRemoveAssignment(assignmentId: string) {
    const { error } = await supabase
      .from('partner_projects').delete().eq('id', assignmentId)
    if (error) { setError(error.message); return }
    setPartnerAssignments(prev => prev.filter(a => a.id !== assignmentId))
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (editRole === 'client' && !editClientId) {
      setError('Debes seleccionar un cliente para el rol client.')
      return
    }
    setSaving(true)
    setError(null)

    const { error: updateErr } = await supabase
      .from('client_access')
      .update({
        role:      editRole,
        client_id: editRole === 'client' ? editClientId : null,
        notes:     editNotes.trim() || null,
        is_active: editActive,
      })
      .eq('id', editingId)

    if (updateErr) { setError(updateErr.message); setSaving(false); return }

    setEditingId(null)
    setSaving(false)
    loadData()
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">Panel</p>
          <h1 className="text-2xl font-bold text-white">Accesos</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gestión de usuarios y su vínculo con clientes del sistema.
          </p>
        </div>
        <button
          onClick={() => { setShowForm(v => !v); setEditingId(null) }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                     bg-white/[0.06] hover:bg-white/[0.1] text-white transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nuevo acceso
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 flex items-start justify-between gap-3">
          <p className="text-sm text-red-400">{error}</p>
          <button onClick={() => setError(null)} className="text-red-400/60 hover:text-red-400 text-lg leading-none shrink-0">×</button>
        </div>
      )}

      {/* ── Create form ────────────────────────────────────────────────────── */}
      {showForm && (
        <div className="mb-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <h2 className="text-sm font-semibold text-white mb-5">Vincular usuario a acceso</h2>

          <div className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3">
            <p className="text-xs text-amber-400/80">
              El usuario debe existir primero en <strong className="font-medium">Supabase → Authentication → Users</strong>.
              Luego vincúlalo aquí con su email.
            </p>
          </div>

          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Email */}
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">Email del usuario</label>
              <input
                type="email"
                required
                value={formEmail}
                onChange={e => setFormEmail(e.target.value)}
                placeholder="lula@ejemplo.com"
                className="w-full rounded-lg border border-white/[0.08] bg-white/[0.04]
                           px-3 py-2 text-sm text-white placeholder-slate-600
                           focus:outline-none focus:border-white/20"
              />
            </div>

            {/* Rol — va primero para condicionar el campo de cliente */}
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">Rol</label>
              <select
                value={formRole}
                onChange={e => {
                  const r = e.target.value as 'admin' | 'client' | 'partner'
                  setFormRole(r)
                  if (r === 'admin' || r === 'partner') setFormClientId('')
                }}
                className="w-full rounded-lg border border-white/[0.08] bg-[#0d0d17]
                           px-3 py-2 text-sm text-white
                           focus:outline-none focus:border-white/20"
              >
                <option value="client">client — solo ve sus proyectos</option>
                <option value="partner">partner — ve proyectos asignados</option>
                <option value="admin">admin — acceso completo al panel</option>
              </select>
            </div>

            {/* Cliente — condicional según rol */}
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">
                Cliente
                {(formRole === 'admin' || formRole === 'partner') && (
                  <span className="ml-2 text-slate-600">(no aplica)</span>
                )}
              </label>
              {formRole === 'client' ? (
                <select
                  required
                  value={formClientId}
                  onChange={e => setFormClientId(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#0d0d17]
                             px-3 py-2 text-sm text-white
                             focus:outline-none focus:border-white/20"
                >
                  <option value="">Seleccionar cliente…</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.business_name}</option>
                  ))}
                </select>
              ) : (
                <div className="w-full rounded-lg border border-white/[0.04] bg-white/[0.02]
                                px-3 py-2 text-sm text-slate-600 cursor-not-allowed">
                  Sin cliente — acceso interno
                </div>
              )}
            </div>

            {/* Notas */}
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">Notas internas (opcional)</label>
              <input
                type="text"
                value={formNotes}
                onChange={e => setFormNotes(e.target.value)}
                placeholder="Ej: Acceso temporal para revisión Q1"
                className="w-full rounded-lg border border-white/[0.08] bg-white/[0.04]
                           px-3 py-2 text-sm text-white placeholder-slate-600
                           focus:outline-none focus:border-white/20"
              />
            </div>

            <div className="sm:col-span-2 flex gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-white text-black
                           hover:bg-white/90 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Guardando…' : 'Crear acceso'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg text-sm text-slate-400
                           hover:text-white transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Table ──────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center">
          <p className="text-slate-500 text-sm">Cargando accesos…</p>
        </div>
      ) : accesses.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center">
          <p className="text-slate-500 text-sm">
            No hay accesos configurados aún. Crea el primero con el botón de arriba.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Usuario</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Cliente</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Rol</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Estado</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Creado</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {accesses.map(access => (
                <>
                  {/* ── Row ── */}
                  <tr
                    key={access.id}
                    className={`transition-colors ${editingId === access.id ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'}`}
                  >
                    <td className="px-5 py-3.5">
                      {access.user_email ? (
                        <div>
                          <span className="text-slate-200 text-sm">{access.user_email}</span>
                          <span className="block font-mono text-[10px] text-slate-600 mt-0.5">
                            {access.user_id.slice(0, 8)}…
                          </span>
                        </div>
                      ) : (
                        <span className="font-mono text-xs text-slate-500">
                          {access.user_id.slice(0, 8)}…
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {access.client_business_name ? (
                        <span className="text-white font-medium">{access.client_business_name}</span>
                      ) : (
                        <span className="text-slate-600 text-xs italic">Interno</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <RoleBadge role={access.role} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge active={access.is_active} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 text-xs">
                      {new Date(access.created_at).toLocaleDateString('es-PE', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {confirmDeleteId === access.id ? (
                        // ── Confirmación inline ──
                        <span className="inline-flex items-center gap-3">
                          <span className="text-xs text-slate-400">¿Eliminar?</span>
                          <button
                            onClick={() => handleDelete(access.id)}
                            className="text-xs text-red-400 hover:text-red-300 font-medium transition-colors"
                          >
                            Sí, eliminar
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs text-slate-500 hover:text-white transition-colors"
                          >
                            Cancelar
                          </button>
                        </span>
                      ) : (
                        // ── Acciones normales ──
                        <span className="inline-flex items-center gap-4">
                          <button
                            onClick={() => { openEdit(access); setShowForm(false); setConfirmDeleteId(null) }}
                            className={`text-xs transition-colors ${
                              editingId === access.id
                                ? 'text-white'
                                : 'text-slate-500 hover:text-white'
                            }`}
                          >
                            {editingId === access.id ? 'Cancelar' : 'Editar'}
                          </button>
                          <button
                            onClick={() => { setConfirmDeleteId(access.id); setEditingId(null) }}
                            className="text-xs text-slate-600 hover:text-red-400 transition-colors"
                          >
                            Eliminar
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>

                  {/* ── Edit panel (inline, bajo la fila) ── */}
                  {editingId === access.id && (
                    <tr key={`${access.id}-edit`}>
                      <td colSpan={6} className="px-5 py-5 bg-white/[0.03] border-b border-white/[0.06]">
                        <form onSubmit={handleSaveEdit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                          {/* Rol */}
                          <div>
                            <label className="block text-xs text-slate-500 mb-1.5">Rol</label>
                            <select
                              value={editRole}
                              onChange={e => {
                                const r = e.target.value as 'admin' | 'client' | 'partner'
                                setEditRole(r)
                                if (r === 'admin' || r === 'partner') setEditClientId('')
                              }}
                              className="w-full rounded-lg border border-white/[0.08] bg-[#0d0d17]
                                         px-3 py-2 text-sm text-white
                                         focus:outline-none focus:border-white/20"
                            >
                              <option value="client">client</option>
                              <option value="partner">partner</option>
                              <option value="admin">admin</option>
                            </select>
                          </div>

                          {/* Cliente — condicional */}
                          <div>
                            <label className="block text-xs text-slate-500 mb-1.5">
                              Cliente
                              {(editRole === 'admin' || editRole === 'partner') && (
                                <span className="ml-2 text-slate-600">(no aplica)</span>
                              )}
                            </label>
                            {editRole === 'client' ? (
                              <select
                                required
                                value={editClientId}
                                onChange={e => setEditClientId(e.target.value)}
                                className="w-full rounded-lg border border-white/[0.08] bg-[#0d0d17]
                                           px-3 py-2 text-sm text-white
                                           focus:outline-none focus:border-white/20"
                              >
                                <option value="">Seleccionar cliente…</option>
                                {clients.map(c => (
                                  <option key={c.id} value={c.id}>{c.business_name}</option>
                                ))}
                              </select>
                            ) : (
                              <div className="w-full rounded-lg border border-white/[0.04] bg-white/[0.02]
                                              px-3 py-2 text-sm text-slate-600 cursor-not-allowed">
                                Sin cliente — acceso interno
                              </div>
                            )}
                          </div>

                          {/* Notas */}
                          <div>
                            <label className="block text-xs text-slate-500 mb-1.5">Notas internas</label>
                            <input
                              type="text"
                              value={editNotes}
                              onChange={e => setEditNotes(e.target.value)}
                              placeholder="Notas opcionales…"
                              className="w-full rounded-lg border border-white/[0.08] bg-white/[0.04]
                                         px-3 py-2 text-sm text-white placeholder-slate-600
                                         focus:outline-none focus:border-white/20"
                            />
                          </div>

                          {/* Estado */}
                          <div>
                            <label className="block text-xs text-slate-500 mb-1.5">Estado</label>
                            <select
                              value={editActive ? 'active' : 'inactive'}
                              onChange={e => setEditActive(e.target.value === 'active')}
                              className="w-full rounded-lg border border-white/[0.08] bg-[#0d0d17]
                                         px-3 py-2 text-sm text-white
                                         focus:outline-none focus:border-white/20"
                            >
                              <option value="active">Activo</option>
                              <option value="inactive">Inactivo</option>
                            </select>
                          </div>

                          {/* ── Partner: proyectos asignados ── */}
                          {editRole === 'partner' && (
                            <div className="sm:col-span-2 lg:col-span-4 border-t border-white/[0.06] pt-4 mt-1">
                              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                                Proyectos asignados
                              </p>

                              {/* Chips */}
                              <div className="flex flex-wrap gap-2 mb-3 min-h-[24px]">
                                {partnerAssignments.length === 0 ? (
                                  <p className="text-xs text-slate-600 italic">Sin proyectos asignados aún</p>
                                ) : partnerAssignments.map(a => (
                                  <span key={a.id}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                                                   bg-white/[0.05] border border-white/[0.08] text-xs text-slate-300">
                                    <span className="font-medium">{a.project_name}</span>
                                    {a.client_name && (
                                      <span className="text-slate-600">· {a.client_name}</span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveAssignment(a.id)}
                                      aria-label="Quitar proyecto"
                                      className="ml-0.5 text-slate-600 hover:text-red-400 transition-colors leading-none"
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}
                              </div>

                              {/* Selector + botón asignar */}
                              {(() => {
                                const assignedIds = new Set(partnerAssignments.map(a => a.project_id))
                                const available   = allProjects.filter(p => !assignedIds.has(p.id))
                                if (available.length === 0) return (
                                  partnerAssignments.length > 0
                                    ? <p className="text-xs text-slate-600 italic">Todos los proyectos ya están asignados</p>
                                    : null
                                )
                                return (
                                  <div className="flex items-center gap-2">
                                    <select
                                      value={assigningProjectId}
                                      onChange={e => setAssigningProjectId(e.target.value)}
                                      className="flex-1 rounded-lg border border-white/[0.08] bg-[#0d0d17]
                                                 px-3 py-1.5 text-sm text-white
                                                 focus:outline-none focus:border-white/20"
                                    >
                                      <option value="">Seleccionar proyecto…</option>
                                      {available.map(p => (
                                        <option key={p.id} value={p.id}>
                                          {p.name}{p.client_name ? ` · ${p.client_name}` : ''}
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      disabled={!assigningProjectId || assigningProject}
                                      onClick={() => {
                                        const a = accesses.find(x => x.id === editingId)
                                        if (a) handleAssignProject(a.user_id)
                                      }}
                                      className="px-3 py-1.5 rounded-lg text-xs font-medium
                                                 bg-white/[0.06] border border-white/[0.08] text-slate-300
                                                 hover:bg-white/[0.12] hover:text-white
                                                 disabled:opacity-40 disabled:cursor-not-allowed
                                                 transition-colors"
                                    >
                                      {assigningProject ? '…' : 'Asignar'}
                                    </button>
                                  </div>
                                )
                              })()}
                            </div>
                          )}

                          {/* Actions */}
                          <div className="sm:col-span-2 lg:col-span-4 flex gap-3 pt-1">
                            <button
                              type="submit"
                              disabled={saving}
                              className="px-4 py-2 rounded-lg text-sm font-medium bg-white text-black
                                         hover:bg-white/90 disabled:opacity-50 transition-colors"
                            >
                              {saving ? 'Guardando…' : 'Guardar cambios'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-4 py-2 rounded-lg text-sm text-slate-400
                                         hover:text-white transition-colors"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Info box ───────────────────────────────────────────────────────── */}
      <div className="mt-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Cómo funciona</p>
        <ul className="space-y-2 text-xs text-slate-500">
          <li>
            <span className="text-slate-400">1.</span>{' '}
            Crea el usuario en <span className="text-slate-300">Supabase → Authentication → Users</span> con email y contraseña.
          </li>
          <li>
            <span className="text-slate-400">2.</span>{' '}
            Rol <span className="text-slate-300">client</span>: vincula al usuario con su cliente. Solo verá los proyectos de ese cliente.
          </li>
          <li>
            <span className="text-slate-400">3.</span>{' '}
            Rol <span className="text-slate-300">admin</span>: acceso completo al panel interno. No requiere cliente.
          </li>
          <li>
            <span className="text-slate-400">4.</span>{' '}
            Rol <span className="text-slate-300">partner</span>: accede al portal y ve solo los proyectos que se le asignen. No requiere cliente.
          </li>
          <li>
            <span className="text-slate-400">5.</span>{' '}
            Usa <span className="text-slate-300">Editar</span> en cualquier fila para cambiar rol, cliente, notas o estado.
          </li>
        </ul>
      </div>
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: 'admin' | 'client' | 'partner' }) {
  if (role === 'admin') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium
                       bg-violet-500/10 text-violet-400 border border-violet-500/20">
        admin
      </span>
    )
  }
  if (role === 'partner') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium
                       bg-amber-500/10 text-amber-400 border border-amber-500/20">
        partner
      </span>
    )
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium
                     bg-sky-500/10 text-sky-400 border border-sky-500/20">
      client
    </span>
  )
}

function StatusBadge({ active }: { active: boolean }) {
  if (active) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        Activo
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
      Inactivo
    </span>
  )
}
