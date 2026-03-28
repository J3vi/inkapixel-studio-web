'use client'

import { motion } from 'framer-motion'

const steps = [
  {
    number: '01',
    title: 'Diagnóstico',
    desc: 'Entendemos el punto real del negocio: qué existe, qué falta y qué se puede mejorar. El trabajo parte de ahí, no de supuestos.',
  },
  {
    number: '02',
    title: 'Ruta de implementación',
    desc: 'Definimos qué se va a construir, en qué orden y con qué criterios. Un plan claro antes de ejecutar — sin sorpresas en el camino.',
  },
  {
    number: '03',
    title: 'Ejecución',
    desc: 'Implementamos con foco y precisión. Cada etapa tiene un entregable y el avance es visible en todo momento a través del portal del proyecto.',
  },
  {
    number: '04',
    title: 'Seguimiento',
    desc: 'Revisamos resultados, ajustamos lo necesario y planificamos la siguiente mejora. El sistema no se entrega y se olvida.',
  },
]

export default function HowWeWork() {
  return (
    <section className="py-28 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#a78bfa] mb-4">
            Proceso de trabajo
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-5">
            Cómo avanzamos contigo
          </h2>
          <p className="text-[#8b8ba8] max-w-xl mx-auto text-base leading-relaxed">
            Primero entendemos el punto real del negocio. Luego definimos la ruta,
            ejecutamos con orden y ajustamos con seguimiento continuo.
          </p>
        </motion.div>

        {/* 2×2 grid */}
        <div className="grid sm:grid-cols-2 gap-5">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: i * 0.08 }}
              viewport={{ once: true }}
              className="group relative bg-white/[0.03] border border-white/[0.06] rounded-2xl p-7
                         hover:bg-white/[0.05] hover:border-[#a78bfa]/20 transition-colors duration-300"
            >
              {/* Step number */}
              <span
                className="block text-5xl font-black leading-none select-none mb-5
                           text-white/[0.06] group-hover:text-[#a78bfa]/15 transition-colors duration-300"
              >
                {step.number}
              </span>

              <h3 className="text-base font-semibold text-white mb-2.5">
                {step.title}
              </h3>
              <p className="text-[#8b8ba8] text-sm leading-relaxed">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
