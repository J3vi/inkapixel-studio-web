// src/components/FAQ.tsx
'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const faqs = [
  {
    q: '¿Qué incluye el diagnóstico inicial?',
    a: 'Revisamos el estado actual de la operación digital: sistemas en uso, flujos de trabajo, herramientas activas y puntos de fricción. Entregamos un informe con hallazgos concretos y un plan de acción priorizado. Sin compromiso de contratación.',
  },
  {
    q: '¿Cuánto tarda una implementación?',
    a: 'Depende del alcance del proyecto. Los tiempos se definen antes de iniciar y se respetan. Proyectos más acotados como un portal o una automatización son más rápidos que sistemas completos con múltiples módulos. Siempre se establece un cronograma claro al inicio.',
  },
  {
    q: '¿Qué necesita el cliente para empezar?',
    a: 'Tres cosas básicas: claridad sobre el objetivo principal, acceso a las plataformas existentes (hosting, dominio, herramientas internas) y disponibilidad para una reunión inicial de diagnóstico. Si falta algo, lo resolvemos juntos antes de arrancar.',
  },
  {
    q: '¿Cada cliente tiene portal o espacio propio?',
    a: 'Sí. Cada proyecto tiene un espacio de trabajo dedicado con acceso al estado del proyecto, entregables, documentación y registro de cambios. Todo centralizado, sin emails dispersos ni confusión sobre qué está activo.',
  },
  {
    q: '¿Cómo se da seguimiento al proyecto?',
    a: 'Trabajamos con checkpoints regulares y reportes de avance con tareas completadas y próximos pasos. El cliente tiene un canal directo con su referente de proyecto y visibilidad del progreso en todo momento.',
  },
  {
    q: '¿Ofrecen soporte después de la entrega?',
    a: 'Sí. Todos los proyectos incluyen un período de soporte post-entrega. También ofrecemos planes de mantenimiento para monitoreo, actualizaciones y mejora continua del sistema. El trabajo no termina con la entrega.',
  },
]

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section className="py-24 px-4 relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[700px] h-[400px] bg-violet-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-3xl mx-auto">
        {/* Heading */}
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          <span className="inline-block text-xs font-semibold tracking-widest text-violet-400 uppercase mb-4">
            Preguntas frecuentes
          </span>
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent leading-tight">
            Lo que suelen preguntar
          </h2>
          <p className="text-slate-400 mt-4 text-base max-w-xl mx-auto">
            Respuestas directas sobre cómo trabajamos, qué incluye cada etapa y qué puede esperar el cliente.
          </p>
        </motion.div>

        {/* Accordion */}
        <div className="flex flex-col gap-3">
          {faqs.map((faq, i) => {
            const isOpen = open === i
            return (
              <motion.div
                key={faq.q}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                viewport={{ once: true }}
                className={`rounded-xl border transition-colors duration-200 ${
                  isOpen
                    ? 'border-violet-500/40 bg-slate-800/70'
                    : 'border-slate-700/60 bg-slate-800/30 hover:border-slate-600/80'
                }`}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left group"
                  aria-expanded={isOpen}
                >
                  <span
                    className={`text-base font-semibold leading-snug transition-colors duration-200 ${
                      isOpen ? 'text-white' : 'text-slate-200 group-hover:text-white'
                    }`}
                  >
                    {faq.q}
                  </span>
                  <span
                    className={`flex-shrink-0 grid h-7 w-7 place-items-center rounded-full border transition-all duration-300 ${
                      isOpen
                        ? 'border-violet-500/60 bg-violet-500/15 text-violet-300 rotate-45'
                        : 'border-slate-600 text-slate-400 group-hover:border-slate-400 group-hover:text-slate-200'
                    }`}
                    aria-hidden="true"
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <line x1="6" y1="1" x2="6" y2="11" />
                      <line x1="1" y1="6" x2="11" y2="6" />
                    </svg>
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-slate-300 text-sm leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
