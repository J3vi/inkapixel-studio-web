// src/components/WhatWeDo.tsx
'use client'

import { motion } from 'framer-motion'

const items = [
  {
    title: 'Meta Ads (IG / FB)',
    desc: 'Estructura de campañas, segmentación, tests y control por KPIs. Sin “magia”, con método.',
    icon: '📣',
  },
  {
    title: 'Creatividad con estrategia',
    desc: 'Creatives que nacen del research: hooks, ángulos, guiones y variantes para aprender rápido.',
    icon: '🎬',
  },
  {
    title: 'Optimización & reporting',
    desc: 'Revisión diaria + optimización semanal. Reportes claros para tomar decisiones sin adivinar.',
    icon: '📈',
  },
]

export default function WhatWeDo() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          className="text-4xl md:text-5xl font-bold text-center mb-6 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          Qué hacemos
        </motion.h2>
        <p className="text-slate-300 text-center max-w-3xl mx-auto mb-12">
          Performance marketing + creatividad. Medimos, iteramos y optimizamos con foco en KPIs reales.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {items.map((x, i) => (
            <motion.div
              key={x.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: i * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -8 }}
              className="bg-slate-800/40 border border-slate-700 rounded-xl p-7 shadow-lg hover:shadow-xl hover:shadow-purple-500/10 transition-all"
            >
              <div className="text-5xl mb-4">{x.icon}</div>
              <h3 className="text-xl font-semibold">{x.title}</h3>
              <p className="text-slate-300 mt-3">{x.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
