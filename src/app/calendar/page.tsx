import { Suspense } from 'react'
import CalendarView from './CalendarView'

export default function Page() {
  return (
    <Suspense fallback={<p className="p-4">Загрузка...</p>}>
      <CalendarView />
    </Suspense>
  )
}