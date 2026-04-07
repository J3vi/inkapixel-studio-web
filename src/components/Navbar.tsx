'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Manrope } from 'next/font/google'
import { supabase } from '@/lib/supabase'
import LoginModal from '@/components/LoginModal'
import type { Session } from '@supabase/supabase-js'

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
})

const navLinks = [
  { label: 'Inicio',         href: '/' },
  { label: 'Servicios',      href: '/servicios' },
  // { label: 'Portafolio',     href: '/portafolio' },
  { label: 'Sobre nosotros', href: '/sobre-nosotros' },
  { label: 'Contacto',       href: '/contacto' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen]   = useState(false)
  const [dropOpen, setDropOpen]   = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [session, setSession]     = useState<Session | null>(null)
  const pathname = usePathname()
  const dropRef  = useRef<HTMLDivElement>(null)

  // Auth session management
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      // Close menus on logout
      if (!session) {
        setDropOpen(false)
        setMenuOpen(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setDropOpen(false)
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <>
      <nav className="fixed top-0 w-full z-50 border-b border-white/[0.06] bg-[#0a0a0f]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo + nombre */}
            <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
              <Image
                src="/brand/logo-inkapixel.svg"
alt="Volkra Studio"
                width={28}
                height={28}
                priority
                className="h-7 w-auto"
              />
              <span
                className={`${manrope.className} text-[15px] tracking-tight text-white leading-none`}
                style={{ fontWeight: 700 }}
              >
Volkra<span className="text-slate-400 font-semibold"> Studio</span>
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-7">
              {navLinks.map(({ label, href }) => {
                const active = pathname === href
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`text-sm transition-colors duration-200 ${
                      active
                        ? 'text-white font-medium'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </Link>
                )
              })}

              {/* Social Media */}
              <div className="flex items-center gap-2">
                <a
                  href="https://www.tiktok.com/@inkapix"
                  target="_blank"
                  rel="noreferrer"
                  title="TikTok"
                  className="rounded-md px-2 py-1 text-sm text-slate-400 transition-colors duration-200 hover:bg-white/5 hover:text-white"
                >
                  TikTok
                </a>
                <a
                  href="https://www.instagram.com/volkra_studio/"
                  target="_blank"
                  rel="noreferrer"
                  title="Instagram"
                  className="rounded-md px-2 py-1 text-sm text-slate-400 transition-colors duration-200 hover:bg-white/5 hover:text-white"
                >
                  Instagram
                </a>
                <a
                  href="https://www.facebook.com/InkaPixelStudio/"
                  target="_blank"
                  rel="noreferrer"
                  title="Facebook"
                  className="rounded-md px-2 py-1 text-sm text-slate-400 transition-colors duration-200 hover:bg-white/5 hover:text-white"
                >
                  Facebook
                </a>
              </div>

            </div>

            {/* Desktop CTA — dropdown */}
            <div className="hidden md:flex items-center relative" ref={dropRef}>
              <button
                onClick={() => setDropOpen(!dropOpen)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-white
                           border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20
                           px-4 py-1.5 rounded-lg transition-colors duration-200"
              >
                {session ? 'Portal' : 'Acceso'}
                <svg
                  width="12" height="12" viewBox="0 0 12 12" fill="none"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                  className={`transition-transform duration-200 ${dropOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                >
                  <polyline points="2 4 6 8 10 4" />
                </svg>
              </button>

              {dropOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-white/10 bg-[#0f0f1a] shadow-xl shadow-black/40 overflow-hidden z-50">
                  {!session ? (
                    <>
                      <button
                        onClick={() => { setDropOpen(false); setLoginOpen(true) }}
                        className="flex w-full items-center gap-2 px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-colors duration-150"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                          <polyline points="10 17 15 12 10 7" />
                          <line x1="15" y1="12" x2="3" y2="12" />
                        </svg>
                        Ingresar
                      </button>
                      <div className="h-px bg-white/[0.06] mx-3" />
                      <Link
                        href="/registro"
                        onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2 px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-colors duration-150"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="11" cy="11" r="8" />
                          <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        Solicitar diagnóstico
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/portal"
                        onClick={() => setDropOpen(false)}
                        className="flex w-full items-center gap-2 px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-colors duration-150"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                          <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                        Ir al portal
                      </Link>
                      <div className="h-px bg-white/[0.06] mx-3" />
                      <button
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2 px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-colors duration-150"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                          <polyline points="10 17 15 12 10 7" />
                          <line x1="15" y1="12" x2="3" y2="12" />
                        </svg>
                        Cerrar sesión
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden flex flex-col justify-center items-center w-8 h-8 gap-1.5"
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
            >
              <span className={`block w-5 h-px bg-slate-400 transition-all duration-200 origin-center
                                ${menuOpen ? 'rotate-45 translate-y-[3.5px]' : ''}`} />
              <span className={`block w-5 h-px bg-slate-400 transition-all duration-200
                                ${menuOpen ? 'opacity-0' : ''}`} />
              <span className={`block w-5 h-px bg-slate-400 transition-all duration-200 origin-center
                                ${menuOpen ? '-rotate-45 -translate-y-[3.5px]' : ''}`} />
            </button>

          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/[0.06] bg-[#0a0a0f]/95 px-4 py-4 flex flex-col gap-4">
            {navLinks.map(({ label, href }) => {
              const active = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`text-sm transition-colors duration-200 ${
                    active ? 'text-white font-medium' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
            <div className="h-px bg-white/[0.06]" />
            {session ? (
              <Link
                href="/portal"
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-white text-center
                           border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20
                           px-4 py-2.5 rounded-lg transition-colors duration-200"
              >
                Ir al portal
              </Link>
            ) : (
              <button
                onClick={() => { setMenuOpen(false); setLoginOpen(true) }}
                className="text-sm text-left text-slate-300 hover:text-white transition-colors duration-200"
              >
                Ingresar
              </button>
            )}
            <Link
              href="/registro"
              onClick={() => setMenuOpen(false)}
              className="text-sm font-medium text-white text-center
                         border border-white/10 bg-white/5
                         px-4 py-2 rounded-lg transition-colors duration-200"
            >
              Solicitar diagnóstico
            </Link>
          </div>
        )}
      </nav>

      {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} />}
    </>
  )
}

