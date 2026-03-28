'use client'

import { motion } from 'framer-motion'

const solutions = [
  {
    number: '01',
    title: 'Presencia digital',
    summary: 'Que te encuentren y te tomen en serio.',
    description:
      'Definimos o afinamos tu identidad digital: landing, web institucional, propuesta de valor clara y estructura de contenido alineada a lo que tu cliente necesita ver antes de contactarte.',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Captación y contacto',
    summary: 'Convertir interés en conversaciones reales.',
    description:
      'Implementamos el sistema por donde entran tus clientes: formularios, páginas de solicitud, flujos de respuesta automática y conexión con tu canal de atención. Sin leads que se pierdan.',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.1 11.91 19.79 19.79 0 0 1 1 3.29 2 2 0 0 1 2.96 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16.92z" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Sistema o web comercial',
    summary: 'La herramienta central de tu operación.',
    description:
      'Desarrollamos la plataforma que tu negocio necesita: desde una web orientada a conversión hasta un sistema con portal de cliente, panel de gestión y flujos internos integrados.',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Automatización operativa',
    summary: 'Que el sistema trabaje aunque no estés.',
    description:
      'Conectamos herramientas y automatizamos tareas repetitivas: notificaciones, seguimientos, reportes y flujos internos que hoy consumen tiempo y atención de tu equipo.',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
]

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.1, ease: 'easeOut' as const },
  }),
}

export default function Services() {
  return (
    <section id="servicios" className="relative py-28 px-4 overflow-hidden">
      {/* Background glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse 60% 45% at 50% 0%, rgba(167,139,250,0.06) 0%, transparent 70%)',
        }}
      />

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
            Cómo ayudamos
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-5">
            Soluciones que implementamos
          </h2>
          <p className="text-[#8b8ba8] max-w-xl mx-auto text-base leading-relaxed">
            No vendemos piezas sueltas. Implementamos lo que tu negocio necesita
            según el punto en que está — con foco en orden, captación y operación.
          </p>
        </motion.div>

        {/* 2×2 grid */}
        <div className="grid sm:grid-cols-2 gap-5">
          {solutions.map((sol, i) => (
            <motion.div
              key={sol.number}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group relative flex flex-col bg-white/[0.03] border border-white/[0.06]
                         rounded-2xl p-7 backdrop-blur-sm
                         hover:border-[#a78bfa]/25 hover:bg-white/[0.05]
                         transition-colors duration-300"
            >
              {/* Order number */}
              <span className="absolute top-7 right-7 text-xs font-mono text-[#2e2e4a] select-none">
                {sol.number}
              </span>

              {/* Icon */}
              <div
                className="mb-6 w-11 h-11 flex items-center justify-center rounded-xl
                           bg-[#a78bfa]/10 text-[#a78bfa]
                           group-hover:bg-[#a78bfa]/20 transition-colors duration-300"
              >
                {sol.icon}
              </div>

              {/* Content */}
              <h3 className="text-lg font-semibold text-white mb-1.5">
                {sol.title}
              </h3>
              <p className="text-sm font-medium text-[#a78bfa]/75 mb-4">
                {sol.summary}
              </p>
              <p className="text-sm text-[#8b8ba8] leading-relaxed">
                {sol.description}
              </p>

              {/* Bottom line on hover */}
              <div className="mt-auto pt-7" aria-hidden="true">
                <div className="h-px w-full bg-gradient-to-r from-[#a78bfa]/0 via-[#a78bfa]/25 to-[#a78bfa]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
