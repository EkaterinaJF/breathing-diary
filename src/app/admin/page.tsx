import { Suspense } from 'react'
import AdminPanel from './AdminPanel'

export default function Page() {
  return (
    <Suspense fallback={<p className="p-4">Загрузка...</p>}>
      <AdminPanel />
    </Suspense>
  )
}