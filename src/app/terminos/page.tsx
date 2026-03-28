import Navbar from '@/components/Navbar'
import PageShell from '@/components/PageShell'
import Link from 'next/link'

export default function TerminosPage() {
  return (
    <>
      <Navbar />
      <PageShell
        title="Términos y condiciones"
subtitle="Condiciones generales de uso del sitio web y servicios de Volkra Studio."
      >
        <div className="space-y-8 max-w-4xl">

          {/* 1. Objeto del sitio web */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">1. Objeto del sitio web</h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
Este sitio web pertenece a <strong>Volkra Studio</strong>, con base de operaciones en Polonia. 
              Sirve para presentar nuestros servicios digitales, captar solicitudes de diagnóstico y facilitar el contacto inicial.
            </p>
            <p className="text-slate-300 leading-relaxed">
              No realizamos pagos directos online en este momento. Todos los servicios se formalizan mediante acuerdo previo.
            </p>
          </section>

          {/* 2. Alcance de los servicios */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">2. Alcance de los servicios</h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
              Ofrecemos servicios flexibles según el alcance acordado, incluyendo:
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-300 mb-6">
              <li>• Diagnóstico digital de operaciones</li>
              <li>• Implementación de soluciones digitales</li>
              <li>• Soporte y seguimiento de proyectos</li>
              <li>• Otras soluciones personalizadas</li>
            </ul>
            <div className="text-sm text-slate-500 bg-slate-900/50 p-4 rounded-lg">
              El alcance exacto de cada servicio se define en el acuerdo específico del proyecto.
            </div>
          </section>

          {/* 3. Cómo se formalizan los servicios */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">3. Cómo se formalizan los servicios</h2>
            <p className="text-slate-300 leading-relaxed">
              Nuestros servicios siguen este flujo general:
            </p>
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 flex-shrink-0 rounded-full bg-indigo-500/30 border border-indigo-500/50 flex items-center justify-center mt-0.5">
                    <span className="text-xs font-bold text-indigo-300">1</span>
                  </div>
                  <div className="text-slate-300">
                    <strong>Solicitud de diagnóstico</strong> vía formulario o contacto directo.
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 flex-shrink-0 rounded-full bg-emerald-500/30 border border-emerald-500/50 flex items-center justify-center mt-0.5">
                    <span className="text-xs font-bold text-emerald-300">2</span>
                  </div>
                  <div className="text-slate-300">
                    <strong>Propuesta detallada</strong> con alcance, plazos y presupuesto.
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 flex-shrink-0 rounded-full bg-blue-500/30 border border-blue-500/50 flex items-center justify-center mt-0.5">
                    <span className="text-xs font-bold text-blue-300">3</span>
                  </div>
                  <div className="text-slate-300">
                    <strong>Acuerdo y formalización</strong> del servicio.
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Ausencia de pago directo online */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">4. Ausencia actual de pago directo online</h2>
            <p className="text-slate-300 mb-4 leading-relaxed">
              Este sitio web no procesa pagos directos en línea actualmente.
            </p>
            <p className="text-slate-300 mb-6 leading-relaxed">
              Cualquier transacción económica se gestiona de forma privada mediante acuerdo directo entre las partes, 
              utilizando métodos acordados (transferencia bancaria u otros).
            </p>
          </section>

          {/* 5. Responsabilidad del usuario */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">5. Responsabilidad del usuario sobre la información</h2>
            <p className="text-slate-300 leading-relaxed">
              Eres responsable de la veracidad, exactitud y legalidad de la información que nos proporciones 
              (nombre, email, descripción de necesidades, etc.).
            </p>
            <div className="mt-6 space-y-3 text-slate-300">
              <div>• Garantizas que tienes derecho a compartir la información proporcionada.</div>
              <div>• No debes enviar contenido ilegal, fraudulento o que vulnere derechos de terceros.</div>
              <div>• Volkra Studio no verifica proactivamente la información recibida.</div>
            </div>
          </section>

          {/* 6. Propiedad intelectual */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">6. Propiedad intelectual del contenido del sitio</h2>
            <p className="text-slate-300 mb-4 leading-relaxed">
Todo el contenido de este sitio web (textos, diseño, estructura, imágenes) es propiedad de 
              <strong>Volkra Studio</strong> o tiene autorización para su uso.
            </p>
            <p className="text-slate-300 mb-6 leading-relaxed">
              Puedes visualizar y usar el sitio para fines informativos, pero no reproducir, distribuir 
              ni modificar el contenido sin permiso expreso.
            </p>
          </section>

          {/* 7. Limitación de responsabilidad */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">7. Limitación razonable de responsabilidad</h2>
            <p className="text-slate-300 leading-relaxed">
Volkra Studio proporciona sus servicios con diligencia profesional, pero:
            </p>
            <div className="mt-6 space-y-3 text-slate-300">
              <div>• No garantizamos resultados específicos (dependen de factores externos).</div>
              <div>• Máxima responsabilidad limitada al importe pagado por el servicio.</div>
              <div>• No responsables de uso indebido de recomendaciones por tu parte.</div>
              <div>• El sitio web se proporciona &quot;tal cual&quot;, sin garantía de ininterrupción.</div>
            </div>
          </section>

          {/* 8. Modificaciones */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">8. Modificaciones del sitio o condiciones</h2>
            <p className="text-slate-300 mb-4 leading-relaxed">
              Podemos modificar el sitio web, sus servicios o estos términos en cualquier momento.
            </p>
            <p className="text-slate-300 leading-relaxed">
              Te notificaremos cambios relevantes por email si ya estás en contacto con nosotros. 
              El uso continuado implica aceptación.
            </p>
          </section>

          {/* 9. Contacto */}
          <section className="rounded-xl border border-white/10 bg-slate-950/40 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">9. Contacto</h2>
            <p className="text-slate-300 mb-4 leading-relaxed">
              Para cualquier duda sobre estos términos o servicios:
            </p>
            <div className="bg-slate-900/50 p-6 rounded-xl border border-white/10">
              <div className="text-sm font-medium text-slate-400 mb-2">Email principal:</div>
              <a 
                href="mailto:inkapixelstu@gmail.com?subject=Consulta Términos y Condiciones" 
                className="inline-flex items-center gap-2.5 text-xl font-bold text-white hover:text-slate-200 mb-4 transition-colors"
              >
                <svg width="20" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                inkapixelstu@gmail.com
              </a>
              <p className="text-sm text-slate-400 mb-6">
                Responderemos en horario laboral.
              </p>
              <div className="pt-4 border-t border-white/10">
                <Link href="/contacto" className="inline-flex items-center gap-2 text-lg font-semibold text-emerald-300 hover:text-emerald-200 transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                    <path d="M21 10c0-3.57-2.78-6.37-6.26-6.38a9.18 9.18 0 0 0-3.86.77 5.72 5.72 0 0 0-1.82.82 7.17 7.17 0 0 0-1.46 1.26L2.9 8.7a7.77 7.77 0 0 0-1.27 1.46 8.03 8.03 0 0 0-.81 1.83 9.58 9.58 0 0 0-.78 3.87C1 16.22 3.83 19 7.47 19l.42-.38c.89-.79 1.75-1.63 2.6-2.46a13.5 13.5 0 0 1 2.62-2.46l.38-.42c.04-.04.79-.78 2.45-2.46.98-.97 1.8-2.07 2.46-2.62.8-.85 1.66-1.72 2.46-2.61L21 10z"/>
                    <circle cx="11.9" cy="11.9" r="1.1"/>
                  </svg>
                  También por WhatsApp en Contacto
                </Link>
              </div>
            </div>
          </section>

          {/* 10. Fecha de última actualización */}
          <div className="text-center pt-8 border-t border-white/10">
            <p className="text-sm text-slate-500">
              Última actualización: <span className="font-semibold text-slate-300">25 de octubre de 2024</span>
            </p>
            <p className="text-xs text-slate-600 mt-2">
              Volkra Studio - Polonia
            </p>
          </div>

        </div>
      </PageShell>
    </>
  )
}
