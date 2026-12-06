import { Suspense } from 'react'
import NewEntryForm from './NewEntryForm'

export default function Page() {
  return (
    <Suspense fallback={<p className="p-4">Загрузка...</p>}>
      <NewEntryForm />
    </Suspense>
  )
}