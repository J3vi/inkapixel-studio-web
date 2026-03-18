import Navbar from '@/components/Navbar'
import PageShell from '@/components/PageShell'

export default function ContactoPage() {
  return (
    <>
      <Navbar />
      <PageShell
        title="Contacto"
        subtitle="Para consultas, diagnósticos o implementaciones. Respondemos con claridad y sin rodeos."
      >
        <div className="space-y-4">

          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-5">
            <div className="text-slate-400 text-sm mb-1">Email</div>
            <a
              href="mailto:inkapixelstu@gmail.com"
              className="text-lg font-semibold text-white hover:text-slate-300 transition-colors"
            >
              inkapixelstu@gmail.com
            </a>
            <p className="mt-1 text-slate-400 text-sm">
              Para consultas, presupuestos o cualquier duda sobre un proyecto.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-5">
            <div className="text-slate-400 text-sm mb-1">WhatsApp</div>
            <a
              href="https://wa.me/48452907401"
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-semibold text-white hover:text-slate-300 transition-colors"
            >
              +48 452 907 401
            </a>
            <p className="mt-1 text-slate-400 text-sm">
              Canal directo para consultas rápidas o para coordinar una reunión inicial.
            </p>
            <a
              href="https://wa.me/48452907401"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-3 text-sm font-medium text-white
                         border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20
                         px-4 py-1.5 rounded-lg transition-colors duration-200"
            >
              Escribir por WhatsApp
            </a>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-5">
            <div className="text-slate-400 text-sm mb-1">Horario de atención</div>
            <div className="text-lg font-semibold">Lunes a viernes · 6:00 a. m. – 4:00 p. m. (Perú)</div>
            <p className="mt-1 text-slate-400 text-sm">
              Atendemos consultas, diagnósticos y seguimiento dentro de ese horario para responder con claridad y avanzar cada proyecto con orden.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-5">
            <div className="text-slate-400 text-sm mb-1">¿No sabes por dónde empezar?</div>
            <div className="text-lg font-semibold">Solicita un diagnóstico</div>
            <p className="mt-1 text-slate-400 text-sm">
              Revisamos tu operación digital actual y te decimos exactamente qué tiene sentido construir primero.
              Sin compromiso.
            </p>
          </div>

        </div>
      </PageShell>
    </>
  )
}
