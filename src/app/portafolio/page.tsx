import Navbar from '@/components/Navbar'
import PageShell from '@/components/PageShell'

export default function PortafolioPage() {
  return (
    <>
      <Navbar />
      <PageShell
        title="Portafolio"
        subtitle="Casos y ejemplos. Por ahora es placeholder (luego metemos casos reales + métricas)."
      >
        <div className="grid md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-xl border border-white/10 bg-gradient-to-br from-slate-950/40 to-slate-900/30 p-5"
            >
              <div className="text-sm text-slate-400">Caso #{i + 1}</div>
              <div className="mt-2 text-lg font-semibold">Nombre del caso</div>
              <div className="mt-2 text-slate-300 text-sm">
                Objetivo, canal, aprendizaje clave.
              </div>
            </div>
          ))}
        </div>
      </PageShell>
    </>
  )
}
