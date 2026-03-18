import Navbar from '@/components/Navbar'

export default function RegistroPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            Solicitar diagnóstico
          </h1>
          <p className="text-slate-400 mb-10">
            Cuéntanos cómo opera tu negocio hoy. Revisamos tu situación actual
            e identificamos qué tiene sentido implementar primero.
          </p>

          <div className="bg-slate-900/40 border border-slate-700 rounded-2xl p-6 md:p-8 shadow-lg">
            <form className="grid gap-5">
              <div className="grid md:grid-cols-2 gap-5">
                <Field label="Nombre completo" placeholder="Tu nombre" />
                <Field label="Email" placeholder="tu@email.com" type="email" />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <Field label="WhatsApp" placeholder="+51..." />
                <Field label="País" placeholder="Perú / Colombia / México" />
              </div>

              <Field label="Tipo de negocio o proyecto" placeholder="Ej: tienda online, consultoría, servicios profesionales" />

              <div className="grid md:grid-cols-2 gap-5">
                <Select
                  label="¿Qué necesitas implementar?"
                  options={[
                    "Página web o landing",
                    "Portal de cliente",
                    "Dashboard o reportes",
                    "Automatización de procesos",
                    "Diagnóstico general",
                    "No lo tengo claro aún",
                  ]}
                />
                <Select
                  label="Situación actual"
                  options={[
                    "Empezando desde cero",
                    "Tengo algo pero no funciona bien",
                    "Quiero mejorar lo que tengo",
                    "Quiero escalar con más orden",
                  ]}
                />
              </div>

              <Textarea
                label="Descripción del proyecto o problema"
                placeholder="Describe brevemente cómo operas hoy y qué te gustaría mejorar o construir..."
              />

              <button
                type="button"
                className="mt-2 inline-flex justify-center items-center px-6 py-3 rounded-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition shadow-lg hover:shadow-xl"
              >
                Enviar solicitud
              </button>
            </form>
          </div>
        </div>
      </main>
    </>
  )
}

function Field({
  label,
  placeholder,
  type = "text",
}: {
  label: string
  placeholder?: string
  type?: string
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm text-slate-300">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className="w-full rounded-lg bg-black/30 border border-slate-700 px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-slate-500"
      />
    </label>
  )
}

function Select({ label, options }: { label: string; options: string[] }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm text-slate-300">{label}</span>
      <select className="w-full rounded-lg bg-black/30 border border-slate-700 px-4 py-3 text-white outline-none focus:border-slate-500">
        <option value="" className="bg-black">—</option>
        {options.map((o) => (
          <option key={o} value={o} className="bg-black">
            {o}
          </option>
        ))}
      </select>
    </label>
  )
}

function Textarea({ label, placeholder }: { label: string; placeholder?: string }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm text-slate-300">{label}</span>
      <textarea
        placeholder={placeholder}
        rows={5}
        className="w-full rounded-lg bg-black/30 border border-slate-700 px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-slate-500 resize-none"
      />
    </label>
  )
}
