'use client'

import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

// ── Types ──────────────────────────────────────────────────────────────────

type ProjectMeta = {
  id:   string
  name: string
}

type ProjectOffer = {
  id:                    string
  project_id:            string
  title:                 string
  summary:               string | null
  currency:              string
  bonuses_text:          string | null
  basic_plan_name:       string | null
  basic_price:           number | null
  basic_includes_text:   string | null
  premium_plan_name:     string | null
  premium_price:         number | null
  premium_includes_text: string | null
  status:                'draft' | 'active' | 'archived'
  sort_order:            number
  created_at:            string
  updated_at:            string
}

type OfferForm = {
  title:                 string
  summary:               string
  currency:              string
  bonuses_text:          string
  basic_plan_name:       string
  basic_price:           string
  basic_includes_text:   string
  premium_plan_name:     string
  premium_price:         string
  premium_includes_text: string
  status:                'draft' | 'active' | 'archived'
}

// ── Constants ──────────────────────────────────────────────────────────────

const EMPTY_FORM: OfferForm = {
  title:                 '',
  summary:               '',
  currency:              'USD',
  bonuses_text:          '',
  basic_plan_name:       'Básico',
  basic_price:           '',
  basic_includes_text:   '',
  premium_plan_name:     'Premium',
  premium_price:         '',
  premium_includes_text: '',
  status:                'draft',
}

const STATUS_LABELS: Record<string, string> = {
  draft:    'Borrador',
  active:   'Activa',
  archived: 'Archivada',
}

const STATUS_CLS: Record<string, string> = {
  draft:    'text-amber-400 bg-amber-400/10 border-amber-400/20',
  active:   'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  archived: 'text-slate-500 bg-white/[0.03] border-white/10',
}

// ── Helpers ────────────────────────────────────────────────────────────────

function fmtPrice(price: number | null, currency: string) {
  if (price == null) return null
  return `${currency} ${Number(price).toLocaleString('es', { minimumFractionDigits: 0 })}`
}

// ── Page ──────────────────────────────────────────────────────────────────

export default function ProjectOfertasPage() {
  const { id }  = useParams<{ id: string }>()
  const router  = useRouter()

  const [meta,       setMeta]       = useState<ProjectMeta | null>(null)
  const [offers,     setOffers]     = useState<ProjectOffer[]>([])
  const [loading,    setLoading]    = useState(true)
  const [notFound,   setNotFound]   = useState(false)

  const [showForm,   setShowForm]   = useState(false)
  const [editingId,  setEditingId]  = useState<string | null>(null)
  const [form,       setForm]       = useState<OfferForm>(EMPTY_FORM)
  const [saving,     setSaving]     = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => { if (id) load(id) }, [id])

  async function load(projectId: string) {
    setLoading(true)
    const [{ data: projData, error }, { data: offersData }] = await Promise.all([
      supabase.from('projects').select('id, name').eq('id', projectId).single(),
      supabase
        .from('project_offers')
        .select('*')
        .eq('project_id', projectId)
        .order('sort_order', { ascending: true })
        .order('created_at',  { ascending: true }),
    ])
    setLoading(false)
    if (error || !projData) { setNotFound(true); return }
    setMeta({ id: projData.id, name: projData.name })
    setOffers((offersData ?? []) as ProjectOffer[])
  }

  function openCreate() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
  }

  function openEdit(offer: ProjectOffer) {
    setEditingId(offer.id)
    setForm({
      title:                 offer.title,
      summary:               offer.summary               ?? '',
      currency:              offer.currency,
      bonuses_text:          offer.bonuses_text          ?? '',
      basic_plan_name:       offer.basic_plan_name       ?? 'Básico',
      basic_price:           offer.basic_price    != null ? String(offer.basic_price)   : '',
      basic_includes_text:   offer.basic_includes_text   ?? '',
      premium_plan_name:     offer.premium_plan_name     ?? 'Premium',
      premium_price:         offer.premium_price  != null ? String(offer.premium_price) : '',
      premium_includes_text: offer.premium_includes_text ?? '',
      status:                offer.status,
    })
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  async function handleSave() {
    if (!meta || !form.title.trim()) return
    setSaving(true)

    const payload = {
      project_id:            meta.id,
      title:                 form.title.trim(),
      summary:               form.summary.trim()               || null,
      currency:              form.currency,
      bonuses_text:          form.bonuses_text.trim()          || null,
      basic_plan_name:       form.basic_plan_name.trim()       || 'Básico',
      basic_price:           form.basic_price   !== ''         ? parseFloat(form.basic_price)   : null,
      basic_includes_text:   form.basic_includes_text.trim()   || null,
      premium_plan_name:     form.premium_plan_name.trim()     || 'Premium',
      premium_price:         form.premium_price !== ''         ? parseFloat(form.premium_price) : null,
      premium_includes_text: form.premium_includes_text.trim() || null,
      status:                form.status,
      updated_at:            new Date().toISOString(),
    }

    if (editingId) {
      const { data, error } = await supabase
        .from('project_offers')
        .update(payload)
        .eq('id', editingId)
        .select('*')
        .single()
      if (!error && data) {
        setOffers(prev => prev.map(o => o.id === editingId ? data as ProjectOffer : o))
      }
    } else {
      const { data, error } = await supabase
        .from('project_offers')
        .insert({ ...payload, sort_order: offers.length })
        .select('*')
        .single()
      if (!error && data) {
        setOffers(prev => [...prev, data as ProjectOffer])
      }
    }

    setSaving(false)
    closeForm()
  }

  async function handleArchive(offer: ProjectOffer) {
    const newStatus = offer.status === 'archived' ? 'draft' : 'archived'
    const { error } = await supabase
      .from('project_offers')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', offer.id)
    if (!error) {
      setOffers(prev => prev.map(o => o.id === offer.id ? { ...o, status: newStatus } : o))
    }
  }

  async function handleDelete(offerId: string) {
    setDeletingId(offerId)
    const { error } = await supabase.from('project_offers').delete().eq('id', offerId)
    setDeletingId(null)
    if (!error) {
      setOffers(prev => prev.filter(o => o.id !== offerId))
    }
  }

  // ── Loading / not found ────────────────────────────────────────────────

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

  const activeOffers   = offers.filter(o => o.status !== 'archived')
  const archivedOffers = offers.filter(o => o.status === 'archived')

  // ── Render ─────────────────────────────────────────────────────────────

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
          Ofertas
        </h1>
      </div>

      {/* Back link + tab nav */}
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
          <Link
            href={`/dashboard/proyectos/${meta.id}/ruta`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white
                       transition-all duration-150"
          >
            Ruta
          </Link>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/15
                           bg-white/[0.08] text-white">
            Ofertas
          </span>
        </div>
      </div>

      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-white">Ofertas comerciales</h2>
        {!showForm && (
          <button
            onClick={openCreate}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white
                       transition-all duration-150"
          >
            + Agregar oferta
          </button>
        )}
      </div>

      {/* ── Form panel ─────────────────────────────────────────────────── */}
      {showForm && (
        <div className="mb-5 rounded-2xl border border-white/[0.1] bg-white/[0.03] p-5 flex flex-col gap-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {editingId ? 'Editar oferta' : 'Nueva oferta'}
          </p>

          {/* General */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-500">Nombre de la oferta *</label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Ej. Pack Lanzamiento Pro"
                className="text-sm bg-white/[0.06] border border-white/[0.12] rounded-xl px-3 py-2
                           text-white placeholder-slate-600 outline-none focus:border-white/25 transition"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-500">Descripción / resumen</label>
              <textarea
                rows={2}
                value={form.summary}
                onChange={e => setForm(f => ({ ...f, summary: e.target.value }))}
                placeholder="Breve descripción de la oferta..."
                className="text-sm bg-white/[0.06] border border-white/[0.12] rounded-xl px-3 py-2
                           text-white placeholder-slate-600 outline-none focus:border-white/25 transition resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-500">Moneda</label>
                <select
                  value={form.currency}
                  onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}
                  className="text-sm bg-white/[0.06] border border-white/[0.12] rounded-xl px-3 py-2
                             text-white outline-none focus:border-white/25 transition appearance-none cursor-pointer"
                >
                  <option value="USD" className="bg-[#0d0d17]">USD</option>
                  <option value="EUR" className="bg-[#0d0d17]">EUR</option>
                  <option value="PEN" className="bg-[#0d0d17]">PEN</option>
                  <option value="MXN" className="bg-[#0d0d17]">MXN</option>
                  <option value="COP" className="bg-[#0d0d17]">COP</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-500">Estado</label>
                <select
                  value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value as OfferForm['status'] }))}
                  className="text-sm bg-white/[0.06] border border-white/[0.12] rounded-xl px-3 py-2
                             text-white outline-none focus:border-white/25 transition appearance-none cursor-pointer"
                >
                  <option value="draft"    className="bg-[#0d0d17]">Borrador</option>
                  <option value="active"   className="bg-[#0d0d17]">Activa</option>
                  <option value="archived" className="bg-[#0d0d17]">Archivada</option>
                </select>
              </div>
            </div>
          </div>

          {/* Plans — side by side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

            {/* Plan básico */}
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 flex flex-col gap-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Plan básico
              </p>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-600">Nombre del plan</label>
                <input
                  type="text"
                  value={form.basic_plan_name}
                  onChange={e => setForm(f => ({ ...f, basic_plan_name: e.target.value }))}
                  placeholder="Básico"
                  className="text-sm bg-white/[0.06] border border-white/[0.10] rounded-lg px-3 py-1.5
                             text-white placeholder-slate-700 outline-none focus:border-white/20 transition"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-600">Precio</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.basic_price}
                  onChange={e => setForm(f => ({ ...f, basic_price: e.target.value }))}
                  placeholder="0.00"
                  className="text-sm bg-white/[0.06] border border-white/[0.10] rounded-lg px-3 py-1.5
                             text-white placeholder-slate-700 outline-none focus:border-white/20 transition"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-600">Qué incluye</label>
                <textarea
                  rows={3}
                  value={form.basic_includes_text}
                  onChange={e => setForm(f => ({ ...f, basic_includes_text: e.target.value }))}
                  placeholder="Lista lo que incluye..."
                  className="text-sm bg-white/[0.06] border border-white/[0.10] rounded-lg px-3 py-1.5
                             text-white placeholder-slate-700 outline-none focus:border-white/20 transition resize-none"
                />
              </div>
            </div>

            {/* Plan premium */}
            <div className="rounded-xl border border-white/[0.12] bg-white/[0.02] p-3.5 flex flex-col gap-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Plan premium
              </p>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-600">Nombre del plan</label>
                <input
                  type="text"
                  value={form.premium_plan_name}
                  onChange={e => setForm(f => ({ ...f, premium_plan_name: e.target.value }))}
                  placeholder="Premium"
                  className="text-sm bg-white/[0.06] border border-white/[0.10] rounded-lg px-3 py-1.5
                             text-white placeholder-slate-700 outline-none focus:border-white/20 transition"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-600">Precio</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.premium_price}
                  onChange={e => setForm(f => ({ ...f, premium_price: e.target.value }))}
                  placeholder="0.00"
                  className="text-sm bg-white/[0.06] border border-white/[0.10] rounded-lg px-3 py-1.5
                             text-white placeholder-slate-700 outline-none focus:border-white/20 transition"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-600">Qué incluye</label>
                <textarea
                  rows={3}
                  value={form.premium_includes_text}
                  onChange={e => setForm(f => ({ ...f, premium_includes_text: e.target.value }))}
                  placeholder="Lista lo que incluye..."
                  className="text-sm bg-white/[0.06] border border-white/[0.10] rounded-lg px-3 py-1.5
                             text-white placeholder-slate-700 outline-none focus:border-white/20 transition resize-none"
                />
              </div>
            </div>
          </div>

          {/* Bonos generales */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-500">Bonos (aplican a ambos planes)</label>
            <textarea
              rows={2}
              value={form.bonuses_text}
              onChange={e => setForm(f => ({ ...f, bonuses_text: e.target.value }))}
              placeholder="Bonos o extras que aplican a toda la oferta..."
              className="text-sm bg-white/[0.06] border border-white/[0.12] rounded-xl px-3 py-2
                         text-white placeholder-slate-600 outline-none focus:border-white/25 transition resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={saving || !form.title.trim()}
              className="text-xs font-semibold px-4 py-1.5 rounded-lg bg-white text-[#0d0d17]
                         hover:bg-white/90 disabled:opacity-40 transition"
            >
              {saving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear oferta'}
            </button>
            <button
              onClick={closeForm}
              className="text-xs font-semibold px-4 py-1.5 rounded-lg border border-white/10
                         bg-white/[0.04] text-slate-400 hover:text-white transition"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {offers.length === 0 && !showForm && (
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-6 py-12
                        flex flex-col items-center gap-4">
          <p className="text-slate-400 text-sm text-center">
            Aún no hay ofertas para este proyecto.
          </p>
          <button
            onClick={openCreate}
            className="text-xs font-semibold px-4 py-2 rounded-lg border border-white/10
                       bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white
                       transition-all duration-150"
          >
            + Agregar oferta
          </button>
        </div>
      )}

      {/* Active & draft offers */}
      {activeOffers.length > 0 && (
        <div className="flex flex-col gap-2">
          {activeOffers.map(offer => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onEdit={openEdit}
              onArchive={handleArchive}
              onDelete={handleDelete}
              isDeleting={deletingId === offer.id}
            />
          ))}
        </div>
      )}

      {/* Archived offers */}
      {archivedOffers.length > 0 && (
        <div className="mt-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Archivadas
          </p>
          <div className="flex flex-col gap-2 opacity-60">
            {archivedOffers.map(offer => (
              <OfferCard
                key={offer.id}
                offer={offer}
                onEdit={openEdit}
                onArchive={handleArchive}
                onDelete={handleDelete}
                isDeleting={deletingId === offer.id}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  )
}

// ── Offer Card ─────────────────────────────────────────────────────────────

function OfferCard({
  offer,
  onEdit,
  onArchive,
  onDelete,
  isDeleting,
}: {
  offer:      ProjectOffer
  onEdit:     (o: ProjectOffer) => void
  onArchive:  (o: ProjectOffer) => void
  onDelete:   (id: string) => void
  isDeleting: boolean
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [expanded,      setExpanded]      = useState(false)

  const basicLabel   = offer.basic_plan_name   ?? 'Básico'
  const premiumLabel = offer.premium_plan_name ?? 'Premium'

  const hasDetails = !!(
    offer.basic_includes_text ||
    offer.premium_includes_text ||
    offer.bonuses_text
  )

  const hasPlans = offer.basic_price != null || offer.premium_price != null

  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">

      {/* Row 1: title + badge */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-sm font-semibold text-white truncate">{offer.title}</h3>
          <span className={`shrink-0 text-[10px] font-semibold px-1.5 py-px rounded-full border ${STATUS_CLS[offer.status]}`}>
            {STATUS_LABELS[offer.status]}
          </span>
        </div>
      </div>

      {/* Row 2: summary */}
      {offer.summary && (
        <p className="text-xs text-slate-500 line-clamp-1 mb-2 leading-relaxed">
          {offer.summary}
        </p>
      )}

      {/* Row 3: plan comparison — always visible */}
      {hasPlans && (
        <div className="grid grid-cols-2 gap-2 mb-2">
          {/* Basic */}
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-0.5">
              {basicLabel}
            </p>
            <p className="text-sm font-bold text-slate-300 tabular-nums">
              {fmtPrice(offer.basic_price, offer.currency) ?? <span className="text-slate-600 font-normal text-xs">—</span>}
            </p>
          </div>
          {/* Premium */}
          <div className="rounded-lg border border-white/[0.10] bg-white/[0.03] px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
              {premiumLabel}
            </p>
            <p className="text-sm font-bold text-white tabular-nums">
              {fmtPrice(offer.premium_price, offer.currency) ?? <span className="text-slate-600 font-normal text-xs">—</span>}
            </p>
          </div>
        </div>
      )}

      {/* Row 4: details toggle */}
      {hasDetails && (
        <div className={expanded ? 'mb-2' : 'mb-1.5'}>
          {!expanded ? (
            <button
              onClick={() => setExpanded(true)}
              className="text-[10px] text-slate-600 hover:text-slate-400 transition-colors duration-150"
            >
              Ver detalles ↓
            </button>
          ) : (
            <div className="pt-2 flex flex-col gap-2.5 border-t border-white/[0.05]">
              {(offer.basic_includes_text || offer.premium_includes_text) && (
                <div className="grid grid-cols-2 gap-3">
                  {offer.basic_includes_text && (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-0.5">
                        {basicLabel} — incluye
                      </p>
                      <p className="text-xs text-slate-400 whitespace-pre-wrap leading-relaxed">
                        {offer.basic_includes_text}
                      </p>
                    </div>
                  )}
                  {offer.premium_includes_text && (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                        {premiumLabel} — incluye
                      </p>
                      <p className="text-xs text-slate-400 whitespace-pre-wrap leading-relaxed">
                        {offer.premium_includes_text}
                      </p>
                    </div>
                  )}
                </div>
              )}
              {offer.bonuses_text && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-0.5">
                    Bonos
                  </p>
                  <p className="text-xs text-slate-400 whitespace-pre-wrap leading-relaxed">
                    {offer.bonuses_text}
                  </p>
                </div>
              )}
              <button
                onClick={() => setExpanded(false)}
                className="text-[10px] text-slate-600 hover:text-slate-400 transition-colors duration-150 self-start"
              >
                ↑ Cerrar
              </button>
            </div>
          )}
        </div>
      )}

      {/* Action bar */}
      <div className="flex items-center gap-2 pt-1.5 border-t border-white/[0.06]">
        <button
          onClick={() => onEdit(offer)}
          className="text-xs text-slate-500 hover:text-white transition-colors duration-150"
        >
          Editar
        </button>
        <span className="text-slate-700">·</span>
        <button
          onClick={() => onArchive(offer)}
          className="text-xs text-slate-500 hover:text-white transition-colors duration-150"
        >
          {offer.status === 'archived' ? 'Desarchivar' : 'Archivar'}
        </button>
        <span className="text-slate-700">·</span>
        {confirmDelete ? (
          <span className="flex items-center gap-1.5">
            <button
              onClick={() => onDelete(offer.id)}
              disabled={isDeleting}
              className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50 transition-colors"
            >
              {isDeleting ? 'Eliminando…' : '¿Confirmar?'}
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-xs text-slate-600 hover:text-slate-400 transition-colors"
            >
              No
            </button>
          </span>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-xs text-slate-500 hover:text-red-400 transition-colors duration-150"
          >
            Eliminar
          </button>
        )}
      </div>

    </div>
  )
}
