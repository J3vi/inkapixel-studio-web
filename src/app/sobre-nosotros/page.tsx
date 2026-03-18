import Navbar from '@/components/Navbar'
import PageShell from '@/components/PageShell'

export default function SobreNosotrosPage() {
  return (
    <>
      <Navbar />
      <PageShell
        title="Sobre nosotros"
        subtitle="Somos un estudio de implementación digital. Construimos sistemas para que los negocios operen con orden, visibilidad y control."
      >
        <div className="space-y-10">

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold">Misión</h2>
            <p className="text-slate-300">
              Ayudar a negocios y marcas a dejar de operar de forma improvisada.
              Lo hacemos construyendo sistemas digitales claros: páginas web, dashboards,
              portales de cliente y automatizaciones que funcionan desde el primer día y
              se mantienen operativos en el tiempo.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold">Visión</h2>
            <p className="text-slate-300">
              Ser el estudio de referencia para negocios que quieren crecer con estructura,
              no con improvisación. Donde cada proyecto tiene un sistema detrás, cada proceso
              tiene un responsable y cada entrega tiene un propósito claro.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold">El problema que resolvemos</h2>
            <p className="text-slate-300">
              La mayoría de los negocios digitales tienen herramientas dispersas, procesos manuales
              que dependen de personas específicas, y sistemas que nadie entiende del todo.
              Eso genera fricción, errores y pérdida de tiempo. Nosotros entramos a ordenar eso.
            </p>
          </section>

          <section className="grid md:grid-cols-3 gap-6">
            {[
              {
                t: 'Estructura',
                d: 'Cada proyecto empieza con un diagnóstico real. Sabemos qué construir, en qué orden y por qué.',
              },
              {
                t: 'Claridad',
                d: 'Nada de promesas vagas. Entregables definidos, estado visible y comunicación directa en todo momento.',
              },
              {
                t: 'Continuidad',
                d: 'No entregamos y desaparecemos. El sistema se mantiene, se ajusta y mejora con el negocio.',
              },
            ].map((x) => (
              <div
                key={x.t}
                className="rounded-xl border border-white/10 bg-slate-950/40 p-6 hover:bg-slate-950/55 transition"
              >
                <div className="text-lg font-semibold">{x.t}</div>
                <div className="mt-2 text-slate-300 text-sm">{x.d}</div>
              </div>
            ))}
          </section>

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold">Cómo trabajamos</h2>
            <p className="text-slate-300">
              Seguimos un proceso estructurado en cada proyecto: diagnóstico, roadmap, implementación
              y seguimiento. Cada etapa tiene entregables concretos y un estado visible para el cliente.
              Usamos herramientas modernas y construimos a medida — sin plantillas genéricas
              ni soluciones de talla única.
            </p>
          </section>

        </div>
      </PageShell>
    </>
  )
}
