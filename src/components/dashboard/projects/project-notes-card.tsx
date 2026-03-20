'use client'

import { useState, useRef, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

type Props = {
  projectId:    string
  initialNotes: string | null
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export default function ProjectNotesCard({ projectId, initialNotes }: Props) {
  const [notes,    setNotes]    = useState(initialNotes ?? '')
  const [draft,    setDraft]    = useState(initialNotes ?? '')
  const [editing,  setEditing]  = useState(false)
  const [status,   setStatus]   = useState<SaveStatus>('idle')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-focus textarea al entrar en edición
  useEffect(() => {
    if (editing) textareaRef.current?.focus()
  }, [editing])

  // "Guardado" desaparece solo después de 2s
  useEffect(() => {
    if (status !== 'saved') return
    const t = setTimeout(() => setStatus('idle'), 2000)
    return () => clearTimeout(t)
  }, [status])

  function handleEdit() {
    setDraft(notes)
    setStatus('idle')
    setEditing(true)
  }

  function handleCancel() {
    setDraft(notes)
    setEditing(false)
    setStatus('idle')
  }

  async function handleSave() {
    setStatus('saving')
    const { error } = await supabase
      .from('projects')
      .update({ notes: draft.trim() || null })
      .eq('id', projectId)
    if (error) {
      setStatus('error')
      return
    }
    setNotes(draft.trim())
    setEditing(false)
    setStatus('saved')
  }

  const hasChanges = draft !== notes

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 grid gap-3">

      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">
          Notas internas
        </p>

        <div className="flex items-center gap-3">
          {/* Feedback */}
          {status === 'saving' && (
            <span className="text-[10px] text-slate-500">Guardando...</span>
          )}
          {status === 'saved' && (
            <span className="text-[10px] text-emerald-500">Guardado</span>
          )}
          {status === 'error' && (
            <span className="text-[10px] text-red-400">Error al guardar</span>
          )}

          {/* Botón editar (cuando no está editando) */}
          {!editing && (
            <button
              onClick={handleEdit}
              className="text-[10px] text-slate-600 hover:text-slate-300 transition-colors"
            >
              Editar
            </button>
          )}
        </div>
      </div>

      {/* Modo lectura */}
      {!editing && (
        notes
          ? <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-wrap">{notes}</p>
          : <p className="text-sm text-slate-600">Sin notas.</p>
      )}

      {/* Modo edición */}
      {editing && (
        <div className="grid gap-2.5">
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            rows={5}
            placeholder="Escribe notas internas del proyecto..."
            className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06]
                       px-3 py-2.5 text-sm text-white placeholder:text-slate-600
                       leading-relaxed resize-none outline-none
                       focus:border-slate-400 transition-colors"
          />

          <div className="flex items-center gap-2 justify-end">
            <button
              onClick={handleCancel}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-500
                         hover:text-slate-300 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={status === 'saving' || !hasChanges}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors
                          ${hasChanges && status !== 'saving'
                            ? 'bg-sky-500/15 text-sky-300 border-sky-500/25 hover:bg-sky-500/25'
                            : 'bg-white/[0.04] text-slate-600 border-white/[0.06] cursor-not-allowed'
                          }`}
            >
              Guardar
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
