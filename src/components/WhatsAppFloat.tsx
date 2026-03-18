'use client'

import React from 'react'

function getWhatsAppUrl() {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''
  const number = raw.replace(/[^\d]/g, '') // limpia por si ponen + o espacios
  if (!number) return 'https://wa.me/'
  return `https://wa.me/${number}`
}

export default function WhatsAppFloat() {
  const url = getWhatsAppUrl()

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Abrir WhatsApp para solicitar información"
      className="fixed bottom-6 right-6 z-[60] grid h-14 w-14 place-items-center rounded-full
                 bg-emerald-500/90 text-white shadow-lg shadow-emerald-500/30
                 ring-1 ring-white/10 backdrop-blur
                 transition-transform duration-200 hover:-translate-y-1 hover:shadow-emerald-500/50
                 focus:outline-none focus:ring-2 focus:ring-emerald-300/60"
      title="WhatsApp"
    >
      {/* Icono simple estilo premium */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 32 32"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M19.11 17.23c-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.36-1.6-1.52-1.87-.16-.27-.02-.42.12-.56.13-.13.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.61-1.47-.84-2.01-.22-.53-.45-.46-.61-.46h-.52c-.18 0-.48.07-.73.34-.25.27-.95.93-.95 2.26 0 1.33.98 2.62 1.12 2.8.14.18 1.92 2.94 4.66 4.12.65.28 1.16.45 1.56.58.65.21 1.25.18 1.72.11.52-.08 1.6-.65 1.83-1.28.23-.63.23-1.17.16-1.28-.07-.11-.25-.18-.52-.32z" />
        <path d="M16.02 3C8.84 3 3 8.83 3 16c0 2.28.61 4.51 1.78 6.46L3 29l6.74-1.73A13 13 0 0 0 16.02 29C23.2 29 29 23.17 29 16S23.2 3 16.02 3zm0 23.67c-2.1 0-4.16-.56-5.96-1.62l-.43-.25-4 .99 1.07-3.9-.28-.45A10.62 10.62 0 0 1 5.33 16c0-5.9 4.8-10.7 10.69-10.7 5.9 0 10.65 4.8 10.65 10.7 0 5.9-4.76 10.67-10.65 10.67z" />
      </svg>
    </a>
  )
}
