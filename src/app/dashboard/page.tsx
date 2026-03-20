'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Row = {
  id:         string
  created_at: string
  full_name:  string
  email:      string
  status:     string
}

const STATUS_LABELS: Record<string, string> = {
  new:       'Nuevo',
  reviewing: 'En revisión',
  qualified: 'Calificado',
  client:    'Cliente',
  discarded: 'Descartado',
}

const KPI_CONFIG = [
  { key: 'new',       label: 'Nuevo',       color: 'text-sky-400',     border: 'border-sky-400/20',    bg: 'bg-sky-400/5'     },
  { key: 'reviewing', label: 'En revisión', color: 'text-yellow-400',  border: 'border-yellow-400/20', bg: 'bg-yellow-400/5'  },
  { key: 'qualified', label: 'Calificado',  color: 'text-emerald-400', border: 'border-emerald-400/20',bg: 'bg-emerald-400/5' },
  { key: 'client',    label: 'Cliente',     color: 'text-violet-400',  border: 'border-violet-400/20', bg: 'bg-violet-400/5'  },
  { key: 'discarded', label: 'Descartado',  color: 'text-red-400/70',  border: 'border-red-400/20',    bg: 'bg-red-400/5'     },
]

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-PE', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

export default function DashboardHome() {
  const [rows,    setRows]    = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  useEffect(() => {
    supabase
      .from('diagnostic_requests')
      .select('id, created_at, full_name, email, status')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        setLoading(false)
        if (error) { setError(error.message); return }
        setRows(data ?? [])
      })
  }, [])

  const counts = KPI_CONFIG.reduce<Record<string, number>>((acc, { key }) => {
    acc[key] = rows.filter(r => r.status === key).length
    return acc
  }, {})

  const recent = rows.slice(0, 5)

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">Panel</p>
      <h1 className="text-2xl font-bold text-white mb-8">Dashboard</h1>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-10">
        {KPI_CONFIG.map(({ key, label, color, border, bg }) => (
          <div
            key={key}
            className={`rounded-2xl border ${border} ${bg} px-5 py-4 flex flex-col gap-1`}
          >
            <p className="text-xs text-slate-500 font-medium">{label}</p>
            <p className={`text-3xl font-bold tabular-nums ${color}`}>
              {loading ? '—' : counts[key]}
            </p>
          </div>
        ))}
      </div>

      {/* Últimas solicitudes */}
      <div className="rounded-2xl border border-white/[0.07] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06] bg-white/[0.02]">
          <p className="text-xs font-semibold tracking-wide uppercase text-slate-500">
            Últimas solicitudes
          </p>
          <Link
            href="/dashboard/solicitudes"
            className="text-xs text-slate-500 hover:text-white transition-colors duration-150"
          >
            Ver todas →
          </Link>
        </div>

        {loading && (
          <p className="px-5 py-6 text-sm text-slate-500">Cargando...</p>
        )}

        {!loading && recent.length === 0 && (
          <p className="px-5 py-6 text-sm text-slate-500">Sin solicitudes aún.</p>
        )}

        {!loading && recent.length > 0 && (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.04]">
                {['Fecha', 'Nombre', 'Email', 'Estado'].map(h => (
                  <th key={h} className="text-left px-5 py-2.5 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map(r => (
                <tr key={r.id} className="border-b border-white/[0.03] last:border-0">
                  <td className="px-5 py-3 text-slate-500 whitespace-nowrap text-xs">{formatDate(r.created_at)}</td>
                  <td className="px-5 py-3 text-white font-medium">{r.full_name}</td>
                  <td className="px-5 py-3 text-slate-400">{r.email}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs text-slate-400">
                      {STATUS_LABELS[r.status] ?? r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
