'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

type Client = {
  id:            string
  created_at:    string
  business_name: string
  contact_name:  string
  country:       string | null
  client_status: string
  services:      string[] | null
  image_url:     string | null
}

// ── Constants ──────────────────────────────────────────────────────────────

const CLIENT_STATUS_LABELS: Record<string, string> = {
  active:   'Activo',
  inactive: 'Inactivo',
  paused:   'Pausado',
  churned:  'Perdido',
}

const CLIENT_STATUS_STYLES: Record<string, string> = {
  active:   'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  inactive: 'text-slate-400  bg-slate-400/10   border-slate-400/20',
  paused:   'text-yellow-400 bg-yellow-400/10  border-yellow-400/20',
  churned:  'text-red-400/70 bg-red-400/10     border-red-400/20',
}

const CLIENT_STATUS_ACCENT: Record<string, string> = {
  active:   'bg-emerald-400/50',
  inactive: 'bg-slate-500/30',
  paused:   'bg-yellow-400/40',
  churned:  'bg-red-400/30',
}

const CLIENT_STATUS_DOT: Record<string, string> = {
  active:   'bg-emerald-400',
  inactive: 'bg-slate-500',
  paused:   'bg-yellow-400',
  churned:  'bg-red-400/70',
}

// ── Helpers ────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-PE', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

function ClientAvatar({ url, name }: { url: string | null; name: string }) {
  const initials = name.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase()
  if (url) {
    return (
      <img src={url} alt={name}
           className="h-16 w-16 rounded-xl object-contain border border-white/[0.08] bg-white/[0.02]" />
    )
  }
  return (
    <div className="h-16 w-16 rounded-xl bg-white/[0.05] border border-white/[0.08]
                    flex items-center justify-center text-xl font-bold
                    text-slate-400 tracking-tight select-none">
      {initials}
    </div>
  )
}

function ServiceTags({ services }: { services: string[] | null }) {
  if (!services?.length) return null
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

// ── Page ───────────────────────────────────────────────────────────────────

export default function ClientesArchivadosPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('clients')
        .select('id, created_at, business_name, contact_name, country, client_status, services, image_url')
        .eq('is_archived', true)
        .order('created_at', { ascending: false })
      setClients(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  async function handleUnarchive(id: string) {
    setClients(cs => cs.filter(c => c.id !== id))
    await supabase.from('clients').update({ is_archived: false }).eq('id', id)
  }

  return (
    <div className="min-h-screen bg-[#080810] px-6 py-10">

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Clientes archivados</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {loading ? '…' : `${clients.length} cliente${clients.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Link href="/dashboard/clientes"
              className="flex items-center gap-1.5 text-[12px] text-slate-500
                         hover:text-slate-200 transition-colors duration-150">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Volver a clientes
        </Link>
      </div>

      {/* Estado de carga */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <span className="text-sm text-slate-600 animate-pulse">Cargando…</span>
        </div>
      )}

      {/* Sin archivados */}
      {!loading && clients.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
               className="text-slate-700">
            <polyline points="21 8 21 21 3 21 3 8" />
            <rect x="1" y="3" width="22" height="5" />
            <line x1="10" y1="12" x2="14" y2="12" />
          </svg>
          <p className="text-sm text-slate-600">No hay clientes archivados</p>
        </div>
      )}

      {/* Grid de cards */}
      {!loading && clients.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,240px))] justify-center gap-4">
          {clients.map(c => {
            const status = (c.client_status ?? 'inactive') as string
            const cls    = CLIENT_STATUS_STYLES[status]  ?? CLIENT_STATUS_STYLES.inactive
            const accent = CLIENT_STATUS_ACCENT[status]  ?? CLIENT_STATUS_ACCENT.inactive
            const dot    = CLIENT_STATUS_DOT[status]     ?? CLIENT_STATUS_DOT.inactive

            return (
              <div key={c.id}
                   className="relative rounded-2xl border border-white/[0.07] bg-white/[0.02]
                              overflow-hidden flex flex-col min-h-[280px]
                              opacity-70 hover:opacity-100 transition-opacity duration-150">

                {/* Header identidad */}
                <div className="relative flex items-center justify-center h-[112px]
                                bg-white/[0.02] border-b border-white/[0.05]">
                  <div className={`absolute top-0 inset-x-0 h-[2px] ${accent}`} />
                  <ClientAvatar url={c.image_url} name={c.business_name} />
                  <span className={`absolute top-3 right-3 inline-flex items-center gap-1
                                    text-[9px] font-semibold tracking-wide uppercase
                                    px-1.5 py-0.5 rounded-full border ${cls}`}>
                    <span className={`w-1 h-1 rounded-full shrink-0 ${dot}`} />
                    {CLIENT_STATUS_LABELS[status] ?? status}
                  </span>
                </div>

                {/* Cuerpo */}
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

                {/* Footer */}
                <div className="px-4 py-3 border-t border-white/[0.04] flex items-center justify-between">
                  <span className="text-[10px] text-slate-600">{formatDate(c.created_at)}</span>
                  {/* Desarchivar */}
                  <button
                    onClick={() => handleUnarchive(c.id)}
                    aria-label="Desarchivar cliente"
                    title="Desarchivar"
                    className="h-6 px-2 flex items-center gap-1 rounded-md
                               text-[10px] font-medium text-slate-500
                               hover:text-slate-200 hover:bg-white/[0.07]
                               transition-all duration-150">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                         stroke="currentColor" strokeWidth="1.8"
                         strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="21 8 21 21 3 21 3 8" />
                      <rect x="1" y="3" width="22" height="5" />
                      <polyline points="9 12 12 15 15 12" />
                      <line x1="12" y1="15" x2="12" y2="9" />
                    </svg>
                    Restaurar
                  </button>
                </div>

              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}
