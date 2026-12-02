import { Suspense } from 'react'
import EntryForm from './EntryForm'

export default function Page() {
  return (
    <Suspense fallback={<p className="p-4">Загрузка...</p>}>
      <EntryForm />
    </Suspense>
  )
}
