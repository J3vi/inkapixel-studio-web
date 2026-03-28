import Navbar from '@/components/Navbar'
import PageShell from '@/components/PageShell'
import Link from 'next/link'

export default function ServiciosPage() {
  return (
    <>
      <Navbar />
      <PageShell
        title="Soluciones Digitales"
        subtitle="No vendemos piezas sueltas, sino implementaciones concretas según el punto exacto en que está tu negocio hoy."
      >
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              number: '01',
              t: 'Presencia digital',
              result: 'Para que tu negocio se vea más claro y confiable desde el primer vistazo.',
              description:
                'Ordenamos tu presencia online para que transmita profesionalismo y facilite que te elijan con más seguridad.',
              includesLabel: 'Incluye por ejemplo:',
              bullets: ['Landing clara de servicios', 'Web institucional enfocada en confianza', 'Mensajes clave de marca'],
              link: '/registro?need=Página%20web%20o%20landing'
            },
            {
              number: '02',
              t: 'Captación y contacto',
              result: 'Para que no pierdas consultas por desorden o falta de seguimiento.',
              description:
                'Estructuramos el flujo de contacto para responder mejor, más rápido y con menos fricción para tu cliente.',
              includesLabel: 'Incluye por ejemplo:',
              bullets: ['Formularios mejor organizados', 'Respuesta inicial automática', 'Seguimiento básico de consultas'],
              link: '/registro?need=Diagnóstico%20general'
            },
            {
              number: '03',
              t: 'Web o sistema comercial',
              result: 'Para que tu web sí ayude a operar o vender, no solo a "estar en internet".',
              description:
                'Diseñamos una base digital útil para tu día a día comercial, conectada con tus procesos reales.',
              includesLabel: 'Incluye por ejemplo:',
              bullets: ['Web orientada a conversión', 'Portal de clientes o proyectos', 'Flujos de gestión comercial'],
              link: '/registro?need=Página%20web%20o%20landing'
            },
            {
              number: '04',
              t: 'Automatización operativa',
              result: 'Para que tu operación dependa menos de tareas manuales repetitivas.',
              description:
                'Simplificamos rutinas operativas para liberar tiempo y reducir errores en la ejecución diaria.',
              includesLabel: 'Incluye por ejemplo:',
              bullets: ['Recordatorios y notificaciones', 'Reportes recurrentes', 'Conexiones entre herramientas'],
              link: '/registro?need=Automatización%20de%20procesos'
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
              <p className="text-sm text-indigo-200/90 mb-2 leading-relaxed">{x.result}</p>
              <p className="text-slate-400 text-sm leading-relaxed mb-3">{x.description}</p>

              <p className="text-xs uppercase tracking-wide text-slate-500 mb-2">{x.includesLabel}</p>
              <ul className="space-y-1 mb-4">
                {x.bullets.map((item) => (
                  <li key={item} className="text-sm text-slate-300 leading-relaxed">
                    • {item}
                  </li>
                ))}
              </ul>
              
              <Link 
                href={x.link} 
                className="inline-block text-sm px-4 py-2 rounded-md bg-indigo-900/40 hover:bg-indigo-800/50 text-indigo-200 border border-indigo-700/30 transition-colors"
              >
                Solicitar diagnóstico
              </Link>
            </div>
          ))}
        </div>
      </PageShell>
    </>
  )
}
