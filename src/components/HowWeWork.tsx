// src/components/HowWeWork.tsx
'use client'

import { motion } from 'framer-motion'

const steps = [
  {
    number: '01',
    title: 'Diagnóstico',
    desc: 'Auditamos tu operación digital actual, herramientas en uso y objetivos de negocio. Identificamos brechas, bloqueos y el punto de partida real.',
  },
  {
    number: '02',
    title: 'Roadmap',
    desc: 'Definimos un plan de trabajo claro: qué se entrega, en qué orden, con qué criterios de éxito. Sin sorpresas en el camino.',
  },
  {
    number: '03',
    title: 'Accesos y materiales',
    desc: 'Solicitamos todo lo necesario antes de comenzar: credenciales, archivos de marca, contenidos y permisos. El trabajo no se detiene por falta de insumos.',
  },
  {
    number: '04',
    title: 'Implementación',
    desc: 'Ejecutamos con foco y precisión. Cada etapa tiene un responsable, un entregable y una fecha. El progreso es visible en todo momento.',
  },
  {
    number: '05',
    title: 'Entrega y portal del cliente',
    desc: 'Entregamos a través de un portal personalizado con acceso a archivos, reportes y estado del proyecto. Todo documentado y organizado.',
  },
  {
    number: '06',
    title: 'Seguimiento y mejora',
    desc: 'Revisamos resultados, resolvemos ajustes y planificamos la siguiente iteración. El trabajo no termina en la entrega.',
  },
]

export default function HowWeWork() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <p className="text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-3">
            Proceso de trabajo
          </p>
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent mb-4">
            Cómo trabajamos
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-base leading-relaxed">
            Cada proyecto sigue el mismo proceso: entender bien, planificar antes de ejecutar
            y entregar con todo documentado. Sin improvisación, sin sorpresas.
          </p>
        </motion.div>

        {/* Steps grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: i * 0.07 }}
              viewport={{ once: true }}
              className="group relative bg-white/[0.03] border border-white/8 rounded-2xl p-7
                         hover:bg-white/[0.055] hover:border-white/15 transition-colors duration-300"
            >
              {/* Step number */}
              <span className="block text-5xl font-black text-white/[0.06] leading-none select-none mb-4
                               group-hover:text-white/[0.09] transition-colors duration-300">
                {step.number}
              </span>

              <h3 className="text-base font-semibold text-white mb-2">
                {step.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {step.desc}
              </p>

              {/* Connector line — visible only on large screens between items that aren't last in row */}
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden lg:block absolute top-10 -right-2.5 w-5 h-px bg-white/10"
                />
              )}
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
