import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import WhatsAppFloat from '@/components/WhatsAppFloat'

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
title: "Volkra Studio",
description: "Volkra Studio. Estudio de implementación digital. Sistemas, portales, dashboards y automatizaciones para negocios que quieren operar con orden.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body
        className={`${inter.className} bg-gradient-to-br from-black via-slate-900 to-slate-800 text-white min-h-screen`}
      >
        {children}
        <WhatsAppFloat />
      </body>
    </html>
  );
}
