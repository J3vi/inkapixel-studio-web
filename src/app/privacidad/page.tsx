import Navbar from '@/components/Navbar'
import PageShell from '@/components/PageShell'
import Link from 'next/link'

export default function PrivacidadPage() {
  return (
    <>
      <Navbar />
      <PageShell
        title="Política de privacidad"
        subtitle="Cómo gestionamos tus datos personales cuando contactas con Volkra Studio."
      >
        <div className="space-y-8 max-w-4xl">

          {/* 1. Responsable */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">1. Responsable del tratamiento</h2>
            <p className="text-slate-300 mb-4 leading-relaxed">
              Volkra Studio es el responsable del tratamiento de tus datos personales. Operamos desde Polonia.
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <div className="text-sm font-medium text-slate-400 mb-2">Nombre</div>
                <div className="text-xl font-bold text-white">Volkra Studio</div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-400 mb-2">Email de contacto</div>
                <a href="mailto:inkapixelstu@gmail.com" className="text-lg font-semibold text-white hover:text-slate-200 transition-colors">
                  inkapixelstu@gmail.com
                </a>
              </div>
            </div>
          </section>

          {/* 2. Datos que recogemos */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">2. Datos personales que recogemos</h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
Recopilamos únicamente los datos que nos proporcionas voluntariamente a través del formulario de contacto o mensaje de WhatsApp:
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-300">
              <li>• Nombre completo</li>
              <li>• Email</li>
              <li>• WhatsApp</li>
              <li>• País</li>
              <li>• Nombre del negocio o proyecto</li>
              <li>• Necesidad específica</li>
              <li>• Situación actual</li>
              <li>• Mensaje adicional</li>
            </ul>
          </section>

          {/* 3. Finalidad */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">3. Finalidad del tratamiento</h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
              Usamos estos datos exclusivamente para:
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="text-slate-300">
• Responder a tu consulta o solicitud de diagnóstico (formulario o WhatsApp)
                </div>
                <div className="text-slate-300">
                  • Gestionar el contacto inicial y seguimiento comercial
                </div>
              </div>
              <div className="space-y-3">
                <div className="text-slate-300">
                  • Coordinar posibles servicios o proyectos contigo
                </div>
              </div>
            </div>
            <p className="mt-6 text-sm text-slate-500">
              No utilizamos tus datos para envíos masivos ni marketing no solicitado.
            </p>
          </section>

          {/* 4. Conservación y protección */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">4. Conservación y protección</h2>
            <p className="text-slate-300 mb-4 leading-relaxed">
              Tus datos se conservan el tiempo necesario para responder a tu consulta. Posteriormente se eliminan o anonimizan.
            </p>
            <p className="text-slate-300 mb-6 leading-relaxed">
              Aplicamos medidas básicas de seguridad para proteger tus datos contra acceso no autorizado, pérdida o alteración.
            </p>
            <div className="text-sm text-slate-500 bg-slate-900/50 p-4 rounded-lg">
              Como operación pequeña, priorizamos la privacidad pero no implementamos medidas empresariales complejas.
            </div>
          </section>

          {/* 5. Compartición */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">5. Con quién compartimos datos</h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
              No vendemos ni compartimos tus datos con terceros. Únicamente se usan servicios básicos de infraestructura:
            </p>
            <ul className="space-y-2 text-slate-300 mb-6">
              <li>• Proveedor de base de datos (para almacenamiento del formulario)</li>
              <li>• Servicios de correo (para notificaciones internas)</li>
            </ul>
            <p className="text-sm text-slate-500">
              Estos servicios están obligados contractualmente a proteger tus datos.
            </p>
          </section>

          {/* 6. Derechos */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">6. Tus derechos</h2>
            <p className="text-slate-300 mb-4 leading-relaxed">
              Puedes ejercer tus derechos de acceso, rectificación, supresión y oposición contactándonos.
            </p>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2 text-slate-300">
                <div>• Acceso: conocer qué datos tenemos</div>
                <div>• Rectificación: corregir datos inexactos</div>
              </div>
              <div className="space-y-2 text-slate-300">
                <div>• Supresión: eliminar tus datos</div>
                <div>• Oposición: no tratar tus datos</div>
              </div>
            </div>
          </section>

          {/* 7. Contacto */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">7. Contacto para privacidad</h2>
            <p className="text-slate-300 mb-4 leading-relaxed">
Para cualquier consulta sobre esta política o tus datos. También por WhatsApp:
            </p>
            <div className="bg-slate-900/50 p-6 rounded-xl border border-white/10">
              <div className="text-sm font-medium text-slate-400 mb-2">Email:</div>
              <a 
                href="mailto:inkapixelstu@gmail.com?subject=Consulta Política de Privacidad" 
                className="inline-flex items-center gap-2.5 text-xl font-bold text-white hover:text-slate-200 mb-2 transition-colors"
              >
                <svg width="20" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                inkapixelstu@gmail.com
              </a>
              <p className="text-sm text-slate-400 mb-6">
                Responderemos en horario laboral (email o WhatsApp).
              </p>
              <div className="pt-4 border-t border-white/10">
                <div className="text-sm font-medium text-slate-400 mb-3">WhatsApp para consultas rápidas:</div>
                <Link href="/contacto" className="inline-flex items-center gap-2 text-lg font-semibold text-emerald-300 hover:text-emerald-200 mb-1 transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                    <path d="M21 10c0-3.57-2.78-6.37-6.26-6.38a9.18 9.18 0 0 0-3.86.77 5.72 5.72 0 0 0-1.82.82 7.17 7.17 0 0 0-1.46 1.26L2.9 8.7a7.77 7.77 0 0 0-1.27 1.46 8.03 8.03 0 0 0-.81 1.83 9.58 9.58 0 0 0-.78 3.87C1 16.22 3.83 19 7.47 19l.42-.38c.89-.79 1.75-1.63 2.6-2.46a13.5 13.5 0 0 1 2.62-2.46l.38-.42c.04-.04.79-.78 2.45-2.46.98-.97 1.8-2.07 2.46-2.62.8-.85 1.66-1.72 2.46-2.61L21 10z"/>
                    <circle cx="11.9" cy="11.9" r="1.1"/>
                  </svg>
                  Ver página de contacto
                </Link>
                <p className="text-xs text-slate-500 mt-1">Disponible en horario laboral.</p>
              </div>
            </div>
          </section>

          {/* 8. Actualización */}
          <div className="text-center pt-8 border-t border-white/10">
            <p className="text-sm text-slate-500">
              Última actualización: <span className="font-semibold text-slate-300">15 de octubre de 2024</span>
            </p>
          </div>

        </div>
      </PageShell>
    </>
  )
}

