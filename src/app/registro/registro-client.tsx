'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const NEEDS = [
  'Página web o landing',
  'Portal de cliente',
  'Dashboard o reportes',
  'Automatización de procesos',
  'Diagnóstico general',
  'No lo tengo claro aún',
]

const STATES = [
  'Empezando desde cero',
  'Tengo algo pero no funciona bien',
  'Quiero mejorar lo que tengo',
  'Quiero escalar con más orden',
]

const EMPTY = {
  full_name: '',
  email: '',
  phone: '',
  country: '',
  business_name: '',
  need: '',
  current_state: '',
  message: '',
}

type FormData = typeof EMPTY
type Status = 'idle' | 'loading' | 'success' | 'error'

export default function RegistroClient() {
  const searchParams = useSearchParams()
  const [form, setForm] = useState<FormData>(EMPTY)
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({})

  useEffect(() => {
    const initialFormData = { ...EMPTY }

    if (searchParams.has('need')) initialFormData.need = searchParams.get('need') || ''
    if (searchParams.has('current_state')) initialFormData.current_state = searchParams.get('current_state') || ''
    if (searchParams.has('business_name')) initialFormData.business_name = searchParams.get('business_name') || ''
    if (searchParams.has('message')) initialFormData.message = searchParams.get('message') || ''

    if (
      initialFormData.need !== EMPTY.need ||
      initialFormData.current_state !== EMPTY.current_state ||
      initialFormData.business_name !== EMPTY.business_name ||
      initialFormData.message !== EMPTY.message
    ) {
      setForm(initialFormData)
    }
  }, [searchParams])

  function set(field: keyof FormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }))
    if (status !== 'idle') setStatus('idle')
  }

  function validate() {
    const e: typeof errors = {}
    if (!form.full_name.trim()) e.full_name = 'Requerido'
    if (!form.email.trim()) e.email = 'Requerido'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email inválido'
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) {
      setErrors(e2)
      return
    }

    setStatus('loading')

    const { error } = await supabase.from('diagnostic_requests').insert([
      {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        country: form.country.trim() || null,
        business_name: form.business_name.trim() || null,
        need: form.need || null,
        current_state: form.current_state || null,
        message: form.message.trim() || null,
      },
    ])

    if (error) {
      setStatus('error')
    } else {
      setStatus('success')
      setForm(EMPTY)
      setErrors({})
    }
  }

  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
          Solicitar diagnóstico
        </h1>
        <p className="text-slate-400 mb-10">
          Cuéntanos cómo opera tu negocio hoy. Revisamos tu situación actual e identificamos qué tiene
          sentido implementar primero.
        </p>

        {status === 'success' && (
          <div className="mb-8 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-300">
            Solicitud enviada correctamente. Revisaremos tu caso y te contactamos pronto.
          </div>
        )}

        {status === 'error' && (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">
            Hubo un problema al enviar. Verifica tu conexión e intenta nuevamente.
          </div>
        )}

        <div className="bg-slate-900/40 border border-slate-700 rounded-2xl p-6 md:p-8 shadow-lg">
          <form onSubmit={handleSubmit} noValidate className="grid gap-5">
            <div className="grid md:grid-cols-2 gap-5">
              <Field
                label="Nombre completo"
                placeholder="Tu nombre"
                value={form.full_name}
                onChange={v => set('full_name', v)}
                error={errors.full_name}
                required
              />
              <Field
                label="Email"
                placeholder="tu@email.com"
                type="email"
                value={form.email}
                onChange={v => set('email', v)}
                error={errors.email}
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <Field
                label="WhatsApp"
                placeholder="+51..."
                value={form.phone}
                onChange={v => set('phone', v)}
              />
              <Field
                label="País"
                placeholder="Perú / Colombia / México"
                value={form.country}
                onChange={v => set('country', v)}
              />
            </div>

            <Field
              label="Nombre del negocio o proyecto"
              placeholder="Ej: tienda online, consultoría, servicios profesionales"
              value={form.business_name}
              onChange={v => set('business_name', v)}
            />

            <div className="grid md:grid-cols-2 gap-5">
              <Select
                label="¿Qué necesitas implementar?"
                options={NEEDS}
                value={form.need}
                onChange={v => set('need', v)}
              />
              <Select
                label="Situación actual"
                options={STATES}
                value={form.current_state}
                onChange={v => set('current_state', v)}
              />
            </div>

            <Textarea
              label="Descripción del proyecto o problema"
              placeholder="Describe brevemente cómo operas hoy y qué te gustaría mejorar o construir..."
              value={form.message}
              onChange={v => set('message', v)}
            />

            <button
              type="submit"
              disabled={status === 'loading'}
              className="mt-2 inline-flex justify-center items-center gap-2 px-6 py-3 rounded-lg
                         font-semibold bg-gradient-to-r from-blue-600 to-purple-600
                         hover:from-blue-700 hover:to-purple-700 transition shadow-lg hover:shadow-xl
                         disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {status === 'loading' ? 'Enviando...' : 'Enviar solicitud'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}

function Field({
  label,
  placeholder,
  type = 'text',
  value,
  onChange,
  error,
  required,
}: {
  label: string
  placeholder?: string
  type?: string
  value: string
  onChange: (v: string) => void
  error?: string
  required?: boolean
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm text-slate-300">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`w-full rounded-lg bg-black/30 border px-4 py-3 text-white
                    placeholder:text-slate-500 outline-none transition-colors
                    focus:border-slate-500
                    ${error ? 'border-red-500/60' : 'border-slate-700'}`}
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </label>
  )
}

function Select({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm text-slate-300">{label}</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full rounded-lg bg-black/30 border border-slate-700 px-4 py-3 text-white outline-none focus:border-slate-500"
      >
        <option value="" className="bg-black">
          —
        </option>
        {options.map(o => (
          <option key={o} value={o} className="bg-black">
            {o}
          </option>
        ))}
      </select>
    </label>
  )
}

function Textarea({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm text-slate-300">{label}</span>
      <textarea
        placeholder={placeholder}
        rows={5}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full rounded-lg bg-black/30 border border-slate-700 px-4 py-3
                   text-white placeholder:text-slate-500 outline-none focus:border-slate-500 resize-none"
      />
    </label>
  )
}
