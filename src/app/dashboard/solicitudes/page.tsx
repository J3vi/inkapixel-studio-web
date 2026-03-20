'use client'

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'

type Request = {
  id:            string
  created_at:    string
  full_name:     string
  email:         string
  phone:         string | null
  country:       string | null
  business_name: string | null
  need:          string | null
  current_state: string | null
  message:       string | null
  status:        string
}

const STATUSES = ['new', 'reviewing', 'qualified', 'client', 'discarded'] as const
type Status = typeof STATUSES[number]

const STATUS_LABELS: Record<Status, string> = {
  new:       'Nuevo',
  reviewing: 'En revisión',
  qualified: 'Calificado',
  client:    'Cliente',
  discarded: 'Descartado',
}

const STATUS_STYLES: Record<Status, string> = {
  new:       'text-sky-400 bg-sky-400/10 border-sky-400/20',
  reviewing: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  qualified: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  client:    'text-violet-400 bg-violet-400/10 border-violet-400/20',
  discarded: 'text-red-400/70 bg-red-400/10 border-red-400/20',
}

function Badge({ status, flash }: { status: string; flash: boolean }) {
  const cls = STATUS_STYLES[status as Status] ?? STATUS_STYLES.new
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border
                      transition-opacity duration-100 ${flash ? 'opacity-40' : 'opacity-100'} ${cls}`}>
      {STATUS_LABELS[status as Status] ?? status}
    </span>
  )
}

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

type ToastKind = 'success' | 'error'
type ToastState = { msg: string; kind: ToastKind } | null

function Toast({ msg, kind }: { msg: string; kind: ToastKind }) {
  const base = 'fixed top-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs font-medium shadow-lg backdrop-blur-sm max-w-xs'
  const styles = kind === 'success'
    ? 'border-emerald-500/25 bg-[#0d0d17]/90 text-emerald-300'
    : 'border-red-500/30    bg-[#0d0d17]/90 text-red-300'
  const icon = kind === 'success'
    ? <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><polyline points="2,7 5.5,10.5 11,3" /></svg>
    : <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0"><line x1="2" y1="2" x2="11" y2="11" /><line x1="11" y1="2" x2="2" y2="11" /></svg>
  return (
    <div className={`${base} ${styles}`}>
      {icon}
      <span>{msg}</span>
    </div>
  )
}

export default function SolicitudesPage() {
  const [requests,    setRequests]    = useState<Request[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [fetchError,  setFetchError]  = useState<string | null>(null)
  const [toast,       setToast]       = useState<ToastState>(null)
  const [flashing,    setFlashing]    = useState<string | null>(null)
  const [selectedId,  setSelectedId]  = useState<string | null>(null)
  const [promotedIds, setPromotedIds] = useState<Set<string>>(new Set())
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const selected = requests.find(r => r.id === selectedId) ?? null

  useEffect(() => {
    load()
    return () => { if (toastTimer.current) clearTimeout(toastTimer.current) }
  }, [])

  useEffect(() => {
    if (!selectedId) return
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setSelectedId(null) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selectedId])

  async function load() {
    setLoadingData(true)
    setFetchError(null)

    const [reqResult, clientsResult] = await Promise.all([
      supabase
        .from('diagnostic_requests')
        .select('id, created_at, full_name, email, phone, country, business_name, need, current_state, message, status')
        .order('created_at', { ascending: false }),
      supabase
        .from('clients')
        .select('source_request_id')
        .not('source_request_id', 'is', null),
    ])

    setLoadingData(false)
    if (reqResult.error) { setFetchError(`Error: ${reqResult.error.message} (${reqResult.error.code})`); return }
    setRequests(reqResult.data ?? [])

    if (!clientsResult.error && clientsResult.data) {
      setPromotedIds(new Set(clientsResult.data.map(c => c.source_request_id as string)))
    }
  }

  function showToast(msg: string, kind: ToastKind) {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ msg, kind })
    toastTimer.current = setTimeout(() => setToast(null), 4000)
  }

  async function autoPromote(r: Request): Promise<'created' | 'existed' | 'error'> {
    if (promotedIds.has(r.id)) return 'existed'

    const { error } = await supabase
      .from('clients')
      .insert({
        business_name:     r.business_name ?? r.full_name,
        contact_name:      r.full_name,
        email:             r.email,
        phone:             r.phone   ?? null,
        country:           r.country ?? null,
        client_status:     'inactive',
        source_request_id: r.id,
      })

    if (error) {
      if (error.code === '23505') {
        // unique_violation → ya existe en BD, actualizar Set local
        setPromotedIds(prev => new Set(prev).add(r.id))
        return 'existed'
      }
      return 'error'
    }

    setPromotedIds(prev => new Set(prev).add(r.id))
    return 'created'
  }

  async function handleStatusChange(id: string, newStatus: string) {
    const prev = requests.find(r => r.id === id)?.status ?? 'new'
    setRequests(rs => rs.map(r => r.id === id ? { ...r, status: newStatus } : r))
    setFlashing(id)
    setTimeout(() => setFlashing(null), 300)

    const { error } = await supabase
      .from('diagnostic_requests')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) {
      setRequests(rs => rs.map(r => r.id === id ? { ...r, status: prev } : r))
      showToast('No se pudo actualizar el estado. Intenta nuevamente.', 'error')
      return
    }

    if (newStatus === 'client') {
      const request = requests.find(r => r.id === id)
      if (request) {
        const result = await autoPromote(request)
        if (result === 'created')  showToast('Estado actualizado y cliente creado.', 'success')
        else if (result === 'existed') showToast('Estado actualizado. El cliente ya existía.', 'success')
        else                           showToast('Estado actualizado. Error al crear el cliente.', 'error')
      }
    } else {
      showToast('Estado actualizado correctamente.', 'success')
    }
  }

  function toggleSelect(id: string) {
    setSelectedId(prev => prev === id ? null : id)
  }

  return (
    <div className="flex gap-5 min-h-0">

      {/* ── Lista ── */}
      <div className={`flex-1 min-w-0 transition-all duration-200`}>
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">Panel</p>
        <h1 className="text-2xl font-bold text-white mb-6">Solicitudes de diagnóstico</h1>

        {loadingData && <p className="text-slate-500 text-sm">Cargando solicitudes...</p>}

        {fetchError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">
            {fetchError}
          </div>
        )}

        {!loadingData && !fetchError && requests.length === 0 && (
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center">
            <p className="text-slate-500 text-sm">Aún no hay solicitudes registradas.</p>
          </div>
        )}

        {requests.length > 0 && (
          <>
            {/* Tabla — desktop */}
            <div className="hidden md:block rounded-2xl border border-white/[0.07] overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                    {['Fecha', 'Nombre', 'Email', 'País', 'Necesidad', 'Estado'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {requests.map((r, i) => {
                    const isSelected = selectedId === r.id
                    return (
                      <tr
                        key={r.id}
                        onClick={() => toggleSelect(r.id)}
                        className={`border-b border-white/[0.04] cursor-pointer transition-colors duration-150
                                    ${isSelected
                                      ? 'bg-white/[0.06]'
                                      : i % 2 !== 0
                                        ? 'bg-white/[0.015] hover:bg-white/[0.04]'
                                        : 'hover:bg-white/[0.03]'
                                    }`}
                      >
                        <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">{formatDate(r.created_at)}</td>
                        <td className="px-5 py-3.5 text-white font-medium">{r.full_name}</td>
                        <td className="px-5 py-3.5 text-slate-300">{r.email}</td>
                        <td className="px-5 py-3.5 text-slate-400">{r.country ?? '—'}</td>
                        <td className="px-5 py-3.5 text-slate-400 max-w-[140px] truncate">{r.need ?? '—'}</td>
                        <td className="px-5 py-3.5" onClick={e => e.stopPropagation()}>
                          <select
                            value={r.status}
                            onChange={e => handleStatusChange(r.id, e.target.value)}
                            className={`border rounded-full text-[11px] font-semibold px-2.5 py-0.5 outline-none
                                        cursor-pointer transition-all duration-150 appearance-none
                                        ${flashing === r.id ? 'opacity-40' : 'opacity-100'}
                                        ${STATUS_STYLES[r.status as Status] ?? STATUS_STYLES.new}`}
                          >
                            {STATUSES.map(s => (
                              <option key={s} value={s} className="bg-[#0d0d17] text-slate-200">{STATUS_LABELS[s]}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Cards — mobile */}
            <div className="md:hidden flex flex-col gap-3">
              {requests.map(r => {
                const isSelected = selectedId === r.id
                return (
                  <div
                    key={r.id}
                    onClick={() => toggleSelect(r.id)}
                    className={`rounded-2xl border px-5 py-4 grid gap-3 cursor-pointer transition-colors duration-150
                                ${isSelected
                                  ? 'border-white/[0.15] bg-white/[0.06]'
                                  : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12]'
                                }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-white font-semibold text-sm">{r.full_name}</span>
                      <Badge status={r.status} flash={flashing === r.id} />
                    </div>
                    <p className="text-slate-400 text-xs">{r.email}</p>
                    {r.need && <p className="text-slate-500 text-xs">{r.need}</p>}
                    <p className="text-slate-600 text-xs">{formatDate(r.created_at)} · {r.country ?? 'País no indicado'}</p>
                  </div>
                )
              })}
            </div>

            <p className="mt-4 text-xs text-slate-600">
              {requests.length} solicitud{requests.length !== 1 ? 'es' : ''} registrada{requests.length !== 1 ? 's' : ''}
            </p>
          </>
        )}
      </div>

      {/* ── Panel de detalle ── */}
      {selected && (
        <aside className="hidden md:flex flex-col w-80 shrink-0 rounded-2xl border border-white/[0.08]
                          bg-[#0d0d17] overflow-hidden">

          {/* Header del panel */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">Detalle</p>
            <button
              onClick={() => setSelectedId(null)}
              aria-label="Cerrar detalle"
              className="grid h-6 w-6 place-items-center rounded-md text-slate-500
                         hover:text-white hover:bg-white/5 transition-colors duration-150"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <line x1="1" y1="1" x2="11" y2="11" />
                <line x1="11" y1="1" x2="1" y2="11" />
              </svg>
            </button>
          </div>

          {/* Contenido */}
          <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">

            {/* Nombre + fecha */}
            <div>
              <h2 className="text-base font-bold text-white leading-snug mb-0.5">
                {selected.full_name}
              </h2>
              <p className="text-xs text-slate-500">{formatDate(selected.created_at)}</p>
            </div>

            {/* Status */}
            <div className="grid gap-1.5">
              <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Estado</p>
              <select
                value={selected.status}
                onChange={e => handleStatusChange(selected.id, e.target.value)}
                className={`self-start border rounded-full text-[11px] font-semibold px-2.5 py-0.5 outline-none
                            cursor-pointer transition-all duration-150 appearance-none
                            ${flashing === selected.id ? 'opacity-40' : 'opacity-100'}
                            ${STATUS_STYLES[selected.status as Status] ?? STATUS_STYLES.new}`}
              >
                {STATUSES.map(s => (
                  <option key={s} value={s} className="bg-[#0d0d17] text-slate-200">{STATUS_LABELS[s]}</option>
                ))}
              </select>
            </div>

            <div className="h-px bg-white/[0.05]" />

            {/* Campos de contacto */}
            <div className="flex flex-col gap-4">
              <DetailRow label="Email"   value={selected.email} />
              <DetailRow label="Teléfono" value={selected.phone} />
              <DetailRow label="País"    value={selected.country} />
            </div>

            <div className="h-px bg-white/[0.05]" />

            {/* Campos de negocio */}
            <div className="flex flex-col gap-4">
              <DetailRow label="Negocio / proyecto" value={selected.business_name} />
              <DetailRow label="Necesidad"           value={selected.need} />
              <DetailRow label="Situación actual"    value={selected.current_state} />
            </div>

            {selected.message && (
              <>
                <div className="h-px bg-white/[0.05]" />
                <div className="grid gap-0.5">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Mensaje</p>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {selected.message}
                  </p>
                </div>
              </>
            )}

            {selected.status === 'client' && promotedIds.has(selected.id) && (
              <>
                <div className="h-px bg-white/[0.05]" />
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl
                                border border-emerald-500/20 bg-emerald-500/[0.06]">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"
                       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                       className="text-emerald-400 shrink-0">
                    <polyline points="2,6 5,9 10,3" />
                  </svg>
                  <span className="text-xs text-emerald-400 font-medium">Registrado en Clientes</span>
                </div>
              </>
            )}

          </div>
        </aside>
      )}

      {/* Panel mobile — overlay */}
      {selected && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedId(null)}
          />
          <div className="relative mt-auto w-full max-h-[85vh] rounded-t-2xl border-t border-white/[0.08]
                          bg-[#0d0d17] overflow-y-auto">

            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] sticky top-0 bg-[#0d0d17]">
              <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">Detalle</p>
              <button
                onClick={() => setSelectedId(null)}
                className="grid h-6 w-6 place-items-center rounded-md text-slate-500 hover:text-white hover:bg-white/5"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="1" y1="1" x2="11" y2="11" />
                  <line x1="11" y1="1" x2="1" y2="11" />
                </svg>
              </button>
            </div>

            <div className="px-5 py-5 flex flex-col gap-5">
              <div>
                <h2 className="text-base font-bold text-white mb-0.5">{selected.full_name}</h2>
                <p className="text-xs text-slate-500">{formatDate(selected.created_at)}</p>
              </div>

              <div className="grid gap-1.5">
                <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Estado</p>
                <select
                  value={selected.status}
                  onChange={e => handleStatusChange(selected.id, e.target.value)}
                  className={`self-start border rounded-full text-[11px] font-semibold px-2.5 py-0.5 outline-none
                              cursor-pointer transition-all duration-150 appearance-none
                              ${flashing === selected.id ? 'opacity-40' : 'opacity-100'}
                              ${STATUS_STYLES[selected.status as Status] ?? STATUS_STYLES.new}`}
                >
                  {STATUSES.map(s => (
                    <option key={s} value={s} className="bg-[#0d0d17] text-slate-200">{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </div>

              <div className="h-px bg-white/[0.05]" />

              <div className="flex flex-col gap-4">
                <DetailRow label="Email"    value={selected.email} />
                <DetailRow label="Teléfono" value={selected.phone} />
                <DetailRow label="País"     value={selected.country} />
              </div>

              <div className="h-px bg-white/[0.05]" />

              <div className="flex flex-col gap-4">
                <DetailRow label="Negocio / proyecto" value={selected.business_name} />
                <DetailRow label="Necesidad"           value={selected.need} />
                <DetailRow label="Situación actual"    value={selected.current_state} />
              </div>

              {selected.message && (
                <>
                  <div className="h-px bg-white/[0.05]" />
                  <div className="grid gap-0.5">
                    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Mensaje</p>
                    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                  </div>
                </>
              )}

              {selected.status === 'client' && promotedIds.has(selected.id) && (
                <>
                  <div className="h-px bg-white/[0.05]" />
                  <div className="flex items-center gap-2 px-3 py-2 mb-4 rounded-xl
                                  border border-emerald-500/20 bg-emerald-500/[0.06]">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"
                         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                         className="text-emerald-400 shrink-0">
                      <polyline points="2,6 5,9 10,3" />
                    </svg>
                    <span className="text-xs text-emerald-400 font-medium">Registrado en Clientes</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  )
}
