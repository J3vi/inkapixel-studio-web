// src/components/Testimonials.tsx
'use client'

import { motion } from 'framer-motion'

const PROJECTS = [
  {
    sector: 'Cliente A',
    scope: 'Tienda online + identidad visual',
    status: 'En producción',
    live: true,
  },
  {
    sector: 'Cliente B',
    scope: 'Web corporativa + sistema de marca',
    status: 'Fase final',
    live: true,
  },
  {
    sector: 'Cliente C',
    scope: 'Catálogo digital + branding',
    status: 'En desarrollo',
    live: false,
  },
  {
    sector: 'Cliente D',
    scope: 'Landing + arquitectura visual',
    status: 'Lanzamiento próximo',
    live: false,
  },
  {
    sector: 'Cliente E',
    scope: 'Identidad + presencia web',
    status: 'En producción',
    live: true,
  },
  {
    sector: 'Cliente F',
    scope: 'Plataforma + comunicación visual',
    status: 'En desarrollo',
    live: false,
  },
]

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
}

export default function Testimonials() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase
                           text-emerald-400 bg-emerald-400/10 border border-emerald-400/20
                           px-4 py-1.5 rounded-full mb-5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            Implementaciones activas
          </span>

          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400
                         bg-clip-text text-transparent mb-4">
            Implementaciones activas
          </h2>

          <p className="text-slate-400 max-w-xl mx-auto text-base leading-relaxed">
            Proyectos en distintas etapas de ejecución. Cada uno con sistema propio,
            estado visible y entregables definidos desde el inicio.
          </p>
        </motion.div>

        {/* Grid de proyectos */}
        <motion.div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {PROJECTS.map((project, i) => (
            <motion.div
              key={i}
              variants={cardVariants}
              className="group relative rounded-2xl border border-slate-700/60 bg-slate-900/50
                         p-6 backdrop-blur-sm
                         hover:border-slate-500/60 hover:bg-slate-800/50
                         transition-colors duration-300"
            >
              {/* Glow sutil en hover */}
              <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100
                              transition-opacity duration-500
                              bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.06),transparent_60%)]" />

              {/* Status badge */}
              <div className="flex items-center justify-between mb-5">
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide
                                  uppercase px-2.5 py-1 rounded-full
                                  ${project.live
                                    ? 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/20'
                                    : 'text-sky-400 bg-sky-400/10 border border-sky-400/20'
                                  }`}>
                  {project.live && (
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                    </span>
                  )}
                  {!project.live && (
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  )}
                  {project.status}
                </span>

                {/* Número de proyecto */}
                <span className="text-xs text-slate-600 font-mono tabular-nums">
                  #{String(i + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Sector */}
              <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-slate-500 mb-2">
                {project.sector}
              </p>

              {/* Alcance */}
              <p className="text-slate-200 font-medium text-base leading-snug mb-5">
                {project.scope}
              </p>

              {/* Barra de progreso decorativa */}
              <div className="h-px w-full bg-slate-700/60 rounded overflow-hidden">
                <div
                  className={`h-full rounded transition-all duration-700
                               ${project.live
                                 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 w-full'
                                 : 'bg-gradient-to-r from-sky-600 to-sky-400 w-3/5'
                               }`}
                />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA inferior */}
        <motion.div
          className="mt-16 text-center"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          <p className="text-slate-500 text-sm mb-4">
            ¿Quieres que tu proyecto aparezca aquí?
          </p>
          <a
            href="#contacto"
            className="inline-flex items-center gap-2 text-sm font-medium text-white
                       bg-white/5 border border-white/10 rounded-full px-6 py-2.5
                       hover:bg-white/10 hover:border-white/20
                       transition-colors duration-200"
          >
            Hablemos de tu proyecto
            <svg
              className="w-3.5 h-3.5 text-slate-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </motion.div>

      </div>
    </section>
  )
}
