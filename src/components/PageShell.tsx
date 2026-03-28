import React from 'react'
import Footer from '@/components/Footer'

type Props = {
  title: string
  subtitle?: string
  children?: React.ReactNode
}

export default function PageShell({ title, subtitle, children }: Props) {
  return (
    <>
      <main className="pt-24 pb-20 px-4 flex-1">
        <div className="max-w-5xl mx-auto">
          <div className="mb-10">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-3 text-slate-300 max-w-2xl">{subtitle}</p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/35 backdrop-blur-md shadow-lg shadow-black/30 p-6 md:p-8">
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

