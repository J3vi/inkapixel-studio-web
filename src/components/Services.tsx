'use client'

import { motion } from 'framer-motion'

const services = [
  {
    number: '01',
    title: 'Diagnóstico Digital',
    summary: 'Auditoría del sistema operativo de tu negocio.',
    description:
      'Revisamos cómo funciona tu operación digital hoy: qué herramientas usas, dónde se generan cuellos de botella, qué procesos se pueden automatizar. El resultado es un roadmap claro con prioridades definidas.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
        <line x1="11" y1="8" x2="11" y2="14" />
        <line x1="8" y1="11" x2="14" y2="11" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Implementación Digital',
    summary: 'Construcción de la infraestructura digital de tu negocio.',
    description:
      'Desarrollamos páginas web, portales de cliente, dashboards y automatizaciones a medida. Cada componente tiene un propósito operativo claro y se integra al flujo real de trabajo.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Soporte y Optimización',
    summary: 'Seguimiento operativo y mejora continua del sistema.',
    description:
      'Después del lanzamiento, monitoreamos el funcionamiento, resolvemos ajustes y planificamos mejoras. El sistema no se entrega y se olvida — se mantiene operativo y evoluciona con el negocio.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
    transition: { duration: 0.6, delay: i * 0.12, ease: 'easeOut' as const },
  }),
}

export default function Services() {
  return (
    <section id="servicios" className="relative py-24 px-4 overflow-hidden">
      {/* Fondo sutil */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(99,102,241,0.07) 0%, transparent 70%)',
        }}
      />

      <div className="max-w-6xl mx-auto">
        {/* Encabezado */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <p className="text-xs font-semibold tracking-[0.25em] uppercase text-indigo-400 mb-4">
            Lo que hacemos
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
            Servicios
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-base leading-relaxed">
            Tres etapas de trabajo concreto: entender el sistema actual,
            construir lo que falta y mantenerlo operativo en el tiempo.
          </p>
        </motion.div>

        {/* Grid de tarjetas */}
        <div className="grid md:grid-cols-3 gap-6">
          {services.map((service, i) => (
            <motion.div
              key={service.number}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="group relative flex flex-col bg-white/[0.03] border border-white/[0.07]
                         rounded-2xl p-8 backdrop-blur-sm
                         hover:border-indigo-500/30 hover:bg-white/[0.05]
                         transition-colors duration-300"
            >
              {/* Número de orden */}
              <span className="absolute top-7 right-8 text-xs font-mono text-slate-600 select-none">
                {service.number}
              </span>

              {/* Icono */}
              <div
                className="mb-6 w-12 h-12 flex items-center justify-center rounded-xl
                           bg-indigo-500/10 text-indigo-300
                           group-hover:bg-indigo-500/20 transition-colors duration-300"
              >
                {service.icon}
              </div>

              {/* Contenido */}
              <h3 className="text-lg font-semibold text-white mb-2">
                {service.title}
              </h3>
              <p className="text-sm font-medium text-indigo-300/80 mb-4">
                {service.summary}
              </p>
              <p className="text-sm text-slate-400 leading-relaxed">
                {service.description}
              </p>

              {/* Línea inferior decorativa */}
              <div
                className="mt-auto pt-8"
                aria-hidden="true"
              >
                <div className="h-px w-full bg-gradient-to-r from-indigo-500/0 via-indigo-500/30 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
