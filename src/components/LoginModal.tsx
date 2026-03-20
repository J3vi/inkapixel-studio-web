'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Props = {
  onClose: () => void
}

export default function LoginModal({ onClose }: Props) {
  const overlayRef   = useRef<HTMLDivElement>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)
  const router       = useRouter()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState<string | null>(null)
  const [loading,  setLoading]  = useState(false)

  useEffect(() => { firstInputRef.current?.focus() }, [])

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  function handleOverlayClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === overlayRef.current) onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!email.trim() || !password.trim()) {
      setError('Completa email y contraseña.')
      return
    }

    setLoading(true)

    const { error: authError } = await supabase.auth.signInWithPassword({
      email:    email.trim(),
      password: password.trim(),
    })

    setLoading(false)

    if (authError) {
      setError('Credenciales incorrectas. Verifica e intenta nuevamente.')
      return
    }

    onClose()
    router.push('/dashboard')
  }

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-[100] flex items-center justify-center px-4
                 bg-black/60 backdrop-blur-sm"
      aria-modal="true"
      role="dialog"
      aria-label="Acceso al portal"
    >
      <div className="relative w-full max-w-sm rounded-2xl border border-white/[0.08]
                      bg-[#0d0d17] shadow-2xl shadow-black/60 p-8">

        {/* Botón cerrar */}
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-4 right-4 grid h-7 w-7 place-items-center rounded-lg
                     text-slate-500 hover:text-white hover:bg-white/5
                     transition-colors duration-150"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <line x1="1" y1="1" x2="13" y2="13" />
            <line x1="13" y1="1" x2="1" y2="13" />
          </svg>
        </button>

        {/* Branding */}
        <div className="flex flex-col items-center mb-8">
          <div className="mb-3">
            <Image
              src="/brand/logo-inkapixel.svg"
              alt="InkaPixel Studio"
              width={36}
              height={36}
              className="h-9 w-auto"
            />
          </div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-slate-500 mb-3">
            InkaPixel Studio
          </p>
          <h2 className="text-xl font-bold text-white leading-tight">
            Acceso al portal
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Ingresa a tu espacio de trabajo
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">

          <label className="grid gap-1.5">
            <span className="text-xs font-medium text-slate-400">Email</span>
            <input
              ref={firstInputRef}
              type="email"
              placeholder="tu@email.com"
              autoComplete="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(null) }}
              className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08]
                         px-4 py-2.5 text-sm text-white placeholder:text-slate-600
                         outline-none focus:border-slate-500 focus:bg-white/[0.06]
                         transition-colors duration-150"
            />
          </label>

          <label className="grid gap-1.5">
            <span className="text-xs font-medium text-slate-400">Contraseña</span>
            <input
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(null) }}
              className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08]
                         px-4 py-2.5 text-sm text-white placeholder:text-slate-600
                         outline-none focus:border-slate-500 focus:bg-white/[0.06]
                         transition-colors duration-150"
            />
          </label>

          {error && (
            <p className="text-xs text-red-400 -mt-1">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full py-2.5 rounded-lg text-sm font-semibold text-white
                       bg-indigo-600 hover:bg-indigo-500
                       transition-colors duration-200 shadow-md shadow-indigo-900/40
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Verificando...' : 'Ingresar'}
          </button>

        </form>

        {/* Link secundario */}
        <div className="mt-5 text-center">
          <button
            type="button"
            className="text-xs text-slate-600 hover:text-slate-400 transition-colors duration-150"
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>

      </div>
    </div>
  )
}
