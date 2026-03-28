'use client'

import { motion } from 'framer-motion'

type ImplementationBlock = {
  title: string
  description: string
  icon: JSX.Element
}

const IMPLEMENTATION_BLOCKS: ImplementationBlock[] = [
  {
    title: 'Web o landing',
    description: 'Base digital para presentar tu oferta con claridad, alinear mensaje comercial y facilitar el primer contacto.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="18" height="14" rx="2" />
        <path d="M3 9h18" />
        <path d="M7 9h1" />
        <path d="M11 9h1" />
      </svg>
    ),
  },
  {
    title: 'Captación de leads',
    description: 'Formularios y puntos de entrada conectados a un flujo ordenado para transformar interés en oportunidades reales.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M20 14.66V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5.34" />
        <polygon points="18 2 22 6 12 16 8 12 4 14 12 22 20 14" />
      </svg>
    ),
  },
  {
    title: 'Seguimiento comercial',
    description: 'Estructura para registrar conversaciones, priorizar contactos y sostener continuidad sin depender de memoria o planillas aisladas.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <line x1="9" y1="9" x2="21" y2="9" />
        <line x1="9" y1="15" x2="21" y2="15" />
        <line x1="9" y1="21" x2="14" y2="21" />
      </svg>
    ),
  },
  {
    title: 'Automatización operativa',
    description: 'Secuencias para tareas repetitivas, avisos internos y validaciones básicas que reducen fricción en la operación diaria.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82z" />
      </svg>
    ),
  },
  {
    title: 'Portal o espacio de trabajo',
    description: 'Área privada para centralizar archivos, estados y acciones frecuentes entre equipo interno, clientes o proveedores.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    title: 'Entregables y documentación',
    description: 'Definiciones de alcance, criterios funcionales y material de handoff para que la implementación quede clara y mantenible.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="9" y1="14" x2="15" y2="14" />
        <line x1="9" y1="18" x2="15" y2="18" />
      </svg>
    ),
  },
]

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE_OUT,
    },
  },
}

export default function Testimonials() {
  return (
    <section id="implementacion" className="relative overflow-hidden px-4 py-24">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-8 h-80 w-80 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.20)_0%,rgba(167,139,250,0.04)_48%,transparent_75%)] blur-3xl" />
        <div className="absolute right-0 top-32 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.18)_0%,rgba(245,158,11,0.03)_46%,transparent_72%)] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          className="mb-14 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          viewport={{ once: true }}
        >
          <span className="mb-5 inline-flex items-center rounded-full border border-[#d97706]/35 bg-[#d97706]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#f59e0b]">
            Qué puede incluir una implementación
          </span>

          <h2 className="mb-4 bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
            Piezas reales para resolver un punto concreto del negocio
          </h2>

          <p className="mx-auto max-w-3xl text-base leading-relaxed text-slate-300/85">
            Cada implementación se adapta al momento de tu empresa. Según contexto y prioridad, el
            alcance puede combinar distintos componentes sin inflar el proyecto ni prometer resultados irreales.
          </p>
        </motion.div>

        <motion.div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {IMPLEMENTATION_BLOCKS.map((block, index) => (
            <motion.div
              key={block.title}
              variants={cardVariants}
              whileHover={{ y: -6, scale: 1.01 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="group relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/55 p-6 backdrop-blur-md transition-all duration-300 hover:border-[#a78bfa]/55 hover:bg-slate-900/75"
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <div className="absolute inset-0 bg-gradient-to-r from-[#a78bfa]/10 via-transparent to-[#f59e0b]/10" />
              </div>

              <div className="relative">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d97706]/30 bg-gradient-to-b from-[#d97706]/20 to-[#a78bfa]/15 text-[#f59e0b]">
                  {block.icon}
                </div>

                <h3 className="mb-2 text-xl font-semibold text-slate-100">{block.title}</h3>
                <p className="text-sm leading-relaxed text-slate-300/85">{block.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          className="mt-14 text-center"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT }}
          viewport={{ once: true }}
        >
          <a
            href="/registro?need=Diagnóstico%20general"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#d97706]/40 bg-slate-900/50 px-8 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-[#f59e0b] hover:bg-[#f59e0b]/10 hover:shadow-lg hover:shadow-[#f59e0b]/20"
          >
            Solicitar diagnóstico
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  )
}
