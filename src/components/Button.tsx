'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

interface ButtonProps {
  children: React.ReactNode
  href: string
  variant: 'primary' | 'secondary'
}

export default function Button({ children, href, variant }: ButtonProps) {
  const baseClasses = "inline-flex items-center px-6 py-3 rounded-lg font-semibold transition-all duration-300"
  const variants = {
    primary: "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:-translate-y-1",
    secondary: "bg-slate-700 text-white hover:bg-slate-600 border border-slate-600"
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <Link href={href} className={`${baseClasses} ${variants[variant]}`}>
        {children}
      </Link>
    </motion.div>
  )
}
