'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import Footer from '@/components/Footer'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  const [user,     setUser]     = useState<User | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace('/')
        return
      }
      setUser(data.session.user)
      setChecking(false)
    })
  }, [router])

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.replace('/')
  }

  if (checking) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <p className="text-slate-500 text-sm">Verificando acceso…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">

      {/* Header */}
      <header className="border-b border-white/[0.06] bg-[#0d0d17]">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">

          <Image
            src="/brand/logo-inkapixel.svg"
alt="Volkra Studio"
            width={22}
            height={22}
            className="h-5 w-auto opacity-70"
          />

          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-600 hidden sm:block truncate max-w-[180px]">
              {user?.email}
            </span>
            <Link
              href="/"
              className="flex items-center gap-1.5 text-xs text-slate-500
                         hover:text-white transition-colors duration-150"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              Ver sitio
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 text-xs text-slate-500
                         hover:text-white transition-colors duration-150"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Salir
            </button>
          </div>

        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-10">
        {children}
      </main>

      <Footer />

    </div>
  )
}

