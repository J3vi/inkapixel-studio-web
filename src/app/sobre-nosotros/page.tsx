import Navbar from '@/components/Navbar'
import PageShell from '@/components/PageShell'

export default function SobreNosotrosPage() {
  return (
    <>
      <Navbar />
      <PageShell
        title="Sobre nosotros"
        subtitle="Implementamos sistemas digitales que ordenan operaciones complejas."
      >
        <div className="space-y-10">

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold">Qué es Volkra Studio</h2>
            <p className="text-slate-300">
              Estudio especializado en implementación digital. Construimos dashboards, portales de cliente y
              sistemas operativos para negocios que necesitan estructura real, no solo presencia online.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold">El problema que vemos</h2>
            <p className="text-slate-300">
              Negocios con procesos manuales, datos dispersos y herramientas que nadie domina.
              Resultado: fricción constante, errores repetidos y crecimiento limitado.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold">Cómo entendemos una implementación</h2>
            <p className="text-slate-300">
              Diagnóstico primero. Roadmap con orden y prioridades. Construcción paso a paso con
              entregables visibles. Seguimiento para ajustes. Nada improvisado, todo documentado.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold mb-4">Nuestros principios de trabajo</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  t: 'Estructura',
                  d: 'Diagnóstico real desde el día 1. Sabemos exactamente qué se construye, por qué y en qué secuencia.',
                },
                {
                  t: 'Claridad',
                  d: 'Entregables definidos. Estado visible 24/7. Comunicación sin ambigüedades.',
                },
                {
                  t: 'Continuidad',
                  d: 'Sistemas que perduran. Ajustes continuos. No desaparecemos después de la entrega.',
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
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold">Lista para ordenar tu operación</h2>
            <p className="text-slate-300">
              Si tu negocio necesita sistemas que funcionen de verdad, hablemos. Empezamos con un diagnóstico concreto.
            </p>
          </section>

        </div>
      </PageShell>
    </>
  )
}
