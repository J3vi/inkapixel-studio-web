'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// ── Types ─────────────────────────────────────────────────────────────────────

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

type PageState = 'loading' | 'no-access' | 'not-found' | 'ready'

// ── Constants ─────────────────────────────────────────────────────────────────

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

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtPrice(price: number | null, currency: string) {
  if (price == null) return null
  return `${currency} ${Number(price).toLocaleString('es', { minimumFractionDigits: 0 })}`
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PortalProjectOfertasPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()

  const [meta,   setMeta]   = useState<ProjectMeta | null>(null)
  const [offers, setOffers] = useState<ProjectOffer[]>([])
  const [state,  setState]  = useState<PageState>('loading')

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
      { data: offersData },
    ] = await Promise.all([
      projectQuery.single(),
      supabase
        .from('project_offers')
        .select('*')
        .eq('project_id', projectId)
        .order('sort_order', { ascending: true })
        .order('created_at',  { ascending: true }),
    ])

    if (projErr || !projData) { setState('not-found'); return }

    setMeta({ id: projData.id, name: projData.name })
    setOffers((offersData ?? []) as ProjectOffer[])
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

  const activeOffers   = offers.filter(o => o.status !== 'archived')
  const archivedOffers = offers.filter(o => o.status === 'archived')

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
          Ofertas
        </h1>
      </div>

      {/* Empty state */}
      {offers.length === 0 && (
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-6 py-12
                        flex flex-col items-center gap-4">
          <p className="text-slate-400 text-sm text-center">
            Aún no hay ofertas para este proyecto.
          </p>
        </div>
      )}

      {/* Active & draft offers */}
      {activeOffers.length > 0 && (
        <div className="flex flex-col gap-2">
          {activeOffers.map(offer => (
            <OfferCard key={offer.id} offer={offer} />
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
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        </div>
      )}

    </div>
  )
}

// ── Offer Card (solo lectura) ──────────────────────────────────────────────────

function OfferCard({ offer }: { offer: ProjectOffer }) {
  const [expanded, setExpanded] = useState(false)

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

      {/* Row 3: plan comparison */}
      {hasPlans && (
        <div className="grid grid-cols-2 gap-2 mb-2">
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-0.5">
              {basicLabel}
            </p>
            <p className="text-sm font-bold text-slate-300 tabular-nums">
              {fmtPrice(offer.basic_price, offer.currency) ?? <span className="text-slate-600 font-normal text-xs">—</span>}
            </p>
          </div>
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
        <div className={expanded ? 'mb-1' : 'mb-0'}>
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

    </div>
  )
}
