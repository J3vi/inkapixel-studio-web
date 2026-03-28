export default function Hero() {
  const blocks = [
    {
      label: "Presencia digital",
      desc: "Web + identidad + posicionamiento",
      status: "Activo",
      statusColor: "#22c55e",
      icon: "◈",
    },
    {
      label: "Captación de leads",
      desc: "Formularios, CRM y flujos de entrada",
      status: "Activo",
      statusColor: "#22c55e",
      icon: "◈",
    },
    {
      label: "Seguimiento comercial",
      desc: "Pipeline, propuestas y cierres",
      status: "Configurando",
      statusColor: "#f59e0b",
      icon: "◈",
    },
    {
      label: "Automatización operativa",
      desc: "Notificaciones, reportes y tareas",
      status: "En progreso",
      statusColor: "#f59e0b",
      icon: "◈",
    },
    {
      label: "Estado del sistema",
      desc: "Visibilidad en tiempo real",
      status: "En cola",
      statusColor: "#3a3a5a",
      icon: "◈",
    },
  ]

  return (
    <section className="min-h-screen bg-[#0a0a0f] flex items-center px-6 py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

        {/* Left — Copy */}
        <div className="flex flex-col gap-7">

          {/* Badge */}
          <span className="inline-flex items-center gap-2 self-start bg-[#1a1a2e] border border-[#2a2a4a] text-[#a78bfa] text-xs font-semibold tracking-widest uppercase px-4 py-2 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#a78bfa] animate-pulse" />
            Implementación Digital
          </span>

          {/* Headline */}
          <h1 className="text-5xl lg:text-6xl font-black text-white leading-[1.08] tracking-tight">
            Tu negocio digital,{" "}
            <span className="bg-gradient-to-r from-[#f59e0b] to-[#a78bfa] bg-clip-text text-transparent">
              estructurado
            </span>
            <br />
            de una vez.
          </h1>

          {/* Subtitle */}
          <p className="text-[#8b8ba8] text-lg leading-relaxed max-w-[26rem]">
            Ayudamos a negocios y marcas personales a ordenar su presencia
            digital, captar mejor y operar con claridad — mediante web,
            estructura comercial y automatización.
          </p>

          {/* Supporting detail */}
          <p className="text-[#5a5a7a] text-sm leading-relaxed max-w-[24rem] -mt-2">
            Sin improvisar. Sin herramientas dispersas. Con un sistema que
            trabaja mientras tú te enfocas en crecer.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap gap-4 mt-1">
            <a
              href="#servicios"
              className="bg-gradient-to-r from-[#f59e0b] to-[#d97706] hover:opacity-90 text-black font-bold px-7 py-3 rounded-xl transition-opacity"
            >
              Ver soluciones
            </a>
            <a
              href="#contacto"
              className="border border-[#2a2a4a] hover:border-[#a78bfa] text-white font-semibold px-7 py-3 rounded-xl transition-colors"
            >
              Solicitar diagnóstico
            </a>
          </div>
        </div>

        {/* Right — Business system preview */}
        <div className="relative flex justify-center lg:justify-end">
          {/* Glow */}
          <div className="absolute -inset-8 bg-[#a78bfa]/8 rounded-3xl blur-3xl pointer-events-none" />

          <div className="relative bg-[#0f0f1a] border border-[#1e1e3a] rounded-2xl overflow-hidden w-full max-w-sm shadow-2xl">

            {/* Window chrome */}
            <div className="flex items-center gap-2 px-4 py-3 bg-[#12121f] border-b border-[#1e1e3a]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-3 text-[#3a3a5a] text-xs font-mono tracking-tight">
                sistema.volkrastudio.com
              </span>
              <span className="ml-auto text-[#22c55e] text-[10px] font-semibold bg-[#22c55e]/10 px-2 py-0.5 rounded-full">
                ● operativo
              </span>
            </div>

            {/* Body */}
            <div className="p-5">

              {/* Client label */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[#4a4a6a] text-[10px] font-semibold tracking-widest uppercase">
                    Implementación activa
                  </p>
                  <p className="text-white text-sm font-semibold mt-0.5">
                    Sistema comercial completo
                  </p>
                </div>
                <span className="text-[#a78bfa] text-[10px] font-medium bg-[#a78bfa]/10 border border-[#a78bfa]/20 px-2 py-1 rounded-lg">
                  Volkra
                </span>
              </div>

              {/* Progress bar */}
              <div className="mb-5">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[#5a5a7a] text-[10px]">Progreso global</span>
                  <span className="text-[#f59e0b] text-[10px] font-semibold">60%</span>
                </div>
                <div className="w-full h-1 bg-[#1e1e3a] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#f59e0b] to-[#a78bfa] rounded-full"
                    style={{ width: "60%" }}
                  />
                </div>
              </div>

              {/* Blocks */}
              <p className="text-[#4a4a6a] text-[10px] font-semibold tracking-widest uppercase mb-3">
                Bloques del sistema
              </p>
              <div className="space-y-1.5 mb-5">
                {blocks.map((block) => (
                  <div
                    key={block.label}
                    className="flex items-center justify-between bg-[#1a1a2e] rounded-lg px-3 py-2.5 gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="text-[8px] mt-0.5 flex-shrink-0"
                        style={{ color: block.statusColor }}
                      >
                        {block.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-white text-xs font-medium leading-none mb-0.5 truncate">
                          {block.label}
                        </p>
                        <p className="text-[#4a4a6a] text-[10px] leading-none truncate">
                          {block.desc}
                        </p>
                      </div>
                    </div>
                    <span
                      className="text-[10px] font-medium whitespace-nowrap flex-shrink-0"
                      style={{ color: block.statusColor }}
                    >
                      {block.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* Divider */}
              <div className="border-t border-[#1e1e3a] mb-4" />

              {/* Next action */}
              <div className="flex items-center gap-3 bg-[#1a1a2e] rounded-lg px-3 py-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] animate-pulse flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-white text-xs font-medium leading-none mb-0.5">
                    Próximo paso
                  </p>
                  <p className="text-[#5a5a7a] text-[10px] truncate">
                    Configurar seguimiento comercial
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
