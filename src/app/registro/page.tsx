import { Suspense } from 'react'
import Navbar from '@/components/Navbar'
import RegistroClient from './registro-client'

export default function RegistroPage() {
  return (
    <>
      <Navbar />
      <Suspense>
        <RegistroClient />
      </Suspense>
    </>
  )
}
