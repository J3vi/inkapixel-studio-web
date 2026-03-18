export default function Hero() {
  return (
    <section className="min-h-screen bg-[#0a0a0f] flex items-center px-6 py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

        {/* Left — Copy */}
        <div className="flex flex-col gap-6">
          {/* Badge */}
          <span className="inline-flex items-center gap-2 self-start bg-[#1a1a2e] border border-[#2a2a4a] text-[#a78bfa] text-xs font-semibold tracking-widest uppercase px-4 py-2 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#a78bfa] animate-pulse" />
            Implementación Digital
          </span>

          {/* Headline */}
          <h1 className="text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight">
            Sistemas digitales{" "}
            <span className="bg-gradient-to-r from-[#f59e0b] to-[#a78bfa] bg-clip-text text-transparent">
              para operar
            </span>
            <br />
            con orden.
          </h1>

          {/* Subtitle */}
          <p className="text-[#8b8ba8] text-lg leading-relaxed max-w-md">
            Diseñamos e implementamos sistemas web a medida — con estado claro,
            procesos automatizados y visibilidad total desde el primer día.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap gap-4 mt-2">
            <a
              href="#servicios"
              className="bg-gradient-to-r from-[#f59e0b] to-[#d97706] hover:opacity-90 text-black font-bold px-7 py-3 rounded-xl transition-opacity"
            >
              Ver servicios
            </a>
            <a
              href="#contacto"
              className="border border-[#2a2a4a] hover:border-[#a78bfa] text-white font-semibold px-7 py-3 rounded-xl transition-colors"
            >
              Hablemos
            </a>
          </div>
        </div>

        {/* Right — System / portal preview */}
        <div className="relative flex justify-center lg:justify-end">
          {/* Glow */}
          <div className="absolute -inset-8 bg-[#a78bfa]/10 rounded-3xl blur-3xl pointer-events-none" />

          <div className="relative bg-[#0f0f1a] border border-[#1e1e3a] rounded-2xl overflow-hidden w-full max-w-sm shadow-2xl">

            {/* Window chrome */}
            <div className="flex items-center gap-2 px-4 py-3 bg-[#12121f] border-b border-[#1e1e3a]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-3 text-[#3a3a5a] text-xs font-mono tracking-tight">
                portal.inkapixel.studio
              </span>
              <span className="ml-auto text-[#22c55e] text-[10px] font-semibold bg-[#22c55e]/10 px-2 py-0.5 rounded-full">
                ● activo
              </span>
            </div>

            {/* Body */}
            <div className="p-5">

              {/* Modules section */}
              <p className="text-[#4a4a6a] text-[10px] font-semibold tracking-widest uppercase mb-3">
                Módulos del sistema
              </p>
              <div className="space-y-1.5 mb-5">
                {[
                  { name: "Panel de administración",     status: "Activo",       color: "#22c55e" },
                  { name: "Flujos de automatización",   status: "Activo",       color: "#22c55e" },
                  { name: "Portal del cliente",          status: "Activo",       color: "#22c55e" },
                  { name: "Sincronización de datos",    status: "Configurando", color: "#f59e0b" },
                  { name: "Dashboard de seguimiento",   status: "En cola",      color: "#3a3a5a" },
                ].map((mod) => (
                  <div
                    key={mod.name}
                    className="flex items-center justify-between bg-[#1a1a2e] rounded-lg px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: mod.color }}
                      />
                      <span className="text-white text-xs">{mod.name}</span>
                    </div>
                    <span className="text-[10px] font-medium" style={{ color: mod.color }}>
                      {mod.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* Divider */}
              <div className="border-t border-[#1e1e3a] mb-4" />

              {/* Activity log */}
              <p className="text-[#4a4a6a] text-[10px] font-semibold tracking-widest uppercase mb-2.5">
                Actividad reciente
              </p>
              <div className="space-y-2">
                {[
                  { msg: "Reporte mensual generado",   time: "hace 2 min" },
                  { msg: "Nuevo usuario registrado",   time: "hace 14 min" },
                  { msg: "Deploy completado — v2.4.1", time: "hace 1 h"   },
                ].map((item) => (
                  <div key={item.msg} className="flex items-center justify-between gap-2">
                    <span className="text-[#8b8ba8] text-[11px] leading-snug">{item.msg}</span>
                    <span className="text-[#3a3a5a] text-[10px] whitespace-nowrap">{item.time}</span>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
