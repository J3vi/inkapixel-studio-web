import Link from 'next/link'

const NAV_LINKS = [
  { label: 'Inicio',           href: '/' },
  { label: 'Servicios',        href: '/servicios' },
  { label: 'Método',           href: '/metodo' },
  { label: 'Proyectos',        href: '/proyectos' },
  { label: 'Contacto',         href: '/contacto' },
  { label: 'Acceso al portal', href: '/portal' },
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
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">

          {/* Brand */}
          <div className="space-y-4">
            <div className="text-xl font-semibold tracking-tight">Inka Pixel Studio</div>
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

        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-xs text-slate-500">
          <div>© {new Date().getFullYear()} Inka Pixel Studio. Todos los derechos reservados.</div>
          <div className="flex gap-5">
            <Link href="/privacidad" className="hover:text-slate-300 transition-colors duration-150">
              Privacidad
            </Link>
            <Link href="/terminos" className="hover:text-slate-300 transition-colors duration-150">
              Términos
            </Link>
          </div>
        </div>

      </div>
    </footer>
  )
}
