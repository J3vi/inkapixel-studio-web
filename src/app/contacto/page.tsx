import Navbar from '@/components/Navbar'
import PageShell from '@/components/PageShell'
import Link from 'next/link'

export default function ContactoPage() {
  return (
    <>
      <Navbar />
      <PageShell
        title="Contacto"
        subtitle="Contáctanos para consultas, diagnósticos o implementaciones. Respuesta clara y directa en horario laboral."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
            <div className="text-slate-400 text-sm mb-1">Email</div>
            <a
              href="mailto:inkapixelstu@gmail.com"
              className="text-lg font-semibold text-white hover:text-slate-300 transition-colors block mb-1"
            >
              inkapixelstu@gmail.com
            </a>
            <p className="text-slate-400 text-sm">
              Consultas, presupuestos y dudas.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
            <div className="text-slate-400 text-sm mb-1">WhatsApp</div>
            <a
              href="https://wa.me/48452907401"
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-semibold text-white hover:text-slate-300 transition-colors block mb-1"
            >
              +48 452 907 401
            </a>
            <p className="text-slate-400 text-sm mb-2">
              Consultas rápidas y coordinación.
            </p>
            <a
              href="https://wa.me/48452907401"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-xs font-medium text-white/90 hover:text-white bg-gradient-to-r from-emerald-900/40 to-emerald-800/40 hover:from-emerald-900/60 hover:to-emerald-800/60 border border-emerald-800/30 hover:border-emerald-700/50 px-3 py-1 rounded-md transition-all duration-200"
            >
              Escribir por WhatsApp
            </a>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
            <div className="text-slate-400 text-sm mb-2">Horario de atención</div>
            <div className="text-sm font-medium text-slate-300 mb-2">LUNES - VIERNES</div>
            <div className="text-lg font-bold text-white mb-1">Perú: 6:00 am - 4:00 pm</div>
            <div className="text-sm text-slate-400">
              Europa: 12:00 pm - 22:00 pm
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
            <div className="text-slate-400 text-sm mb-2">¿No sabes por dónde empezar?</div>
            <div className="text-lg font-semibold text-white mb-1">Solicita un diagnóstico</div>
            <p className="text-slate-400 text-sm mb-3">
              Revisión de tu operación digital. Sin compromiso.
            </p>
            <Link
              href="/registro"
              className="inline-flex items-center text-xs font-medium text-white/90 hover:text-white bg-gradient-to-r from-indigo-900/30 to-blue-800/30 hover:from-indigo-900/50 hover:to-blue-800/50 border border-indigo-800/20 hover:border-indigo-700/40 px-4 py-1.5 rounded-md transition-all duration-200"
            >
              Solicitar diagnóstico
            </Link>
          </div>

        </div>
      </PageShell>
    </>
  )
}
