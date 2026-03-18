import Navbar from '@/components/Navbar'
import PageShell from '@/components/PageShell'

export default function ServiciosPage() {
  return (
    <>
      <Navbar />
      <PageShell
        title="Servicios"
        subtitle="Tres etapas de trabajo concreto: entender el sistema actual, construir lo que falta y mantenerlo operativo en el tiempo."
      >
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              number: '01',
              t: 'Diagnóstico Digital',
              d: 'Revisamos cómo funciona tu operación digital hoy: qué herramientas usas, dónde se generan cuellos de botella y qué procesos se pueden automatizar. El resultado es un roadmap claro con prioridades definidas.',
            },
            {
              number: '02',
              t: 'Implementación Digital',
              d: 'Desarrollamos páginas web, portales de cliente, dashboards y automatizaciones a medida. Cada componente tiene un propósito operativo claro y se integra al flujo real de trabajo.',
            },
            {
              number: '03',
              t: 'Soporte y Optimización',
              d: 'Después del lanzamiento, monitoreamos el funcionamiento, resolvemos ajustes y planificamos mejoras. El sistema se mantiene operativo y evoluciona con el negocio.',
            },
          ].map((x) => (
            <div
              key={x.t}
              className="relative rounded-xl border border-white/10 bg-slate-950/40 p-6 hover:bg-slate-950/55 transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-indigo-500/10"
            >
              <span className="absolute top-5 right-5 text-xs font-mono text-slate-700 select-none">
                {x.number}
              </span>
              <h3 className="text-xl font-semibold text-white mb-2">{x.t}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{x.d}</p>
            </div>
          ))}
        </div>
      </PageShell>
    </>
  )
}
