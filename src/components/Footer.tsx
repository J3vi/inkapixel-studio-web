import Link from 'next/link'

const NAV_LINKS = [
  { label: 'Inicio',           href: '/' },
  { label: 'Servicios',        href: '/servicios' },
  { label: 'Contacto',         href: '/contacto' },
  { label: 'Acceso al portal', href: '/portal' },
]

const SOCIAL_LINKS = [
  { label: 'TikTok', href: 'https://www.tiktok.com/@inkapix' },
  { label: 'Instagram', href: 'https://www.instagram.com/volkra_studio/' },
  { label: 'Facebook', href: 'https://www.facebook.com/InkaPixelStudio/' },
]

const SERVICES = [
  'Páginas web',
  'Automatización',
  'Dashboards',
  'Portales de cliente',
  'Sistemas digitales',
]

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/60 bg-black/30">
      <div className="max-w-7xl mx-auto px-4 py-12">

        {/* Main grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div className="space-y-4">
            <div className="text-xl font-semibold tracking-tight">Volkra Studio</div>
            <p className="text-sm leading-relaxed text-slate-400 max-w-xs">
              Estudio de implementación digital. Construimos páginas web, automatizaciones,
              dashboards y sistemas a medida para que tu negocio opere mejor.
            </p>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Servicios
            </div>
            <ul className="space-y-2">
              {SERVICES.map((s) => (
                <li key={s} className="text-sm text-slate-400">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Navegación
            </div>
            <ul className="space-y-2">
              {NAV_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Síguenos
            </div>
            <ul className="space-y-2">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-slate-800/60 text-xs text-slate-500 text-center">
          © {new Date().getFullYear()} Volkra Studio. Todos los derechos reservados. |{' '}
          <Link
            href="/privacidad"
            className="text-slate-300 hover:text-white underline decoration-slate-500 hover:decoration-white transition-all duration-150"
          >
            Política de privacidad
          </Link>
          {' | '}
          <Link
            href="/terminos"
            className="text-slate-300 hover:text-white underline decoration-slate-500 hover:decoration-white transition-all duration-150"
          >
            Términos y condiciones
          </Link>
        </div>

      </div>
    </footer>
  )
}
