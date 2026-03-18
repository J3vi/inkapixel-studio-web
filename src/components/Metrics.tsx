// src/components/Metrics.tsx
'use client'

import { motion } from 'framer-motion'

const pillars = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    label: 'Estado del proyecto',
    description: 'Visibilidad en tiempo real del avance, pendientes y próximos pasos. Sin ambigüedad.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    label: 'Tiempo ahorrado',
    description: 'Procesos manuales eliminados o automatizados para que el equipo enfoque su energía en lo que importa.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
    label: 'Automatizaciones activas',
    description: 'Flujos configurados que trabajan solos: notificaciones, seguimientos, registros y más.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    label: 'Seguimiento centralizado',
    description: 'Cada contacto registrado, asignado y con historial. El equipo sabe exactamente en qué punto está cada relación.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
    label: 'Agenda y coordinación',
    description: 'Calendario integrado con confirmaciones, recordatorios y registro post-reunión. Sin fricción entre las partes.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="9" y1="13" x2="15" y2="13" />
        <line x1="9" y1="17" x2="15" y2="17" />
      </svg>
    ),
    label: 'Entregables centralizados',
    description: 'Propuestas, reportes, accesos y documentos en un solo lugar accesible para todo el equipo.',
  },
]

export default function Metrics() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500 mb-4 font-medium">
            Visibilidad operativa
          </p>
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent leading-tight">
            Orden, visibilidad y control
          </h2>
          <p className="mt-5 text-slate-400 max-w-2xl mx-auto text-base leading-relaxed">
            Construimos sistemas donde cada proyecto tiene estado claro, cada tarea tiene dueño
            y cada proceso funciona sin supervisión constante.
          </p>
        </motion.div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pillars.map((p, i) => (
            <motion.div
              key={p.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: i * 0.07 }}
              viewport={{ once: true }}
              className="group relative bg-slate-900/60 border border-slate-800 rounded-2xl p-6
                         hover:border-slate-600 hover:bg-slate-900/80
                         transition-all duration-300"
            >
              {/* Subtle glow on hover */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100
                              bg-gradient-to-br from-blue-500/5 to-transparent transition-opacity duration-300 pointer-events-none" />

              {/* Icon */}
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl
                              bg-slate-800 border border-slate-700 text-slate-300
                              group-hover:border-slate-600 group-hover:text-white
                              transition-colors duration-200 mb-4">
                {p.icon}
              </div>

              {/* Label */}
              <h3 className="text-white font-semibold text-base mb-2 leading-snug">
                {p.label}
              </h3>

              {/* Description */}
              <p className="text-slate-500 text-sm leading-relaxed group-hover:text-slate-400 transition-colors duration-200">
                {p.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Footer note */}
        <motion.p
          className="mt-12 text-center text-slate-600 text-xs tracking-wide"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
        >
          Cada sistema se adapta al flujo real del cliente — sin plantillas genéricas.
        </motion.p>

      </div>
    </section>
  )
}
