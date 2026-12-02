'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type Entry = {
  id: string; date: string; time: string | null
  event_custom_text: string | null; notes: string | null
  kp_before: number | null; pressure_before: number | null; pulse_before: number | null; hrv_before: number | null
  kp_after: number | null; pressure_after: number | null; pulse_after: number | null; hrv_after: number | null
  events: { name: string } | null
}

const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']
const WEEKDAYS = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс']

function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

export default function CalendarPage() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [selectedDate, setSelectedDate] = useState(toISO(new Date()))
  const [viewDate, setViewDate] = useState(new Date())

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()

  async function load() {
    const { data } = await supabase
      .from('entries').select('*, events(name)')
      .eq('date', selectedDate).order('time', { ascending: true })
    setEntries(data || [])
  }

  useEffect(() => { load() }, [selectedDate])

  function selectDate(iso: string) {
    setSelectedDate(iso)
    const d = new Date(iso + 'T00:00:00')
    setViewDate(new Date(d.getFullYear(), d.getMonth(), 1))
  }

  function shiftMonth(delta: number) {
    setViewDate(new Date(year, month + delta, 1))
  }

  const firstDay = new Date(year, month, 1)
  const startWeekday = (firstDay.getDay() + 6) % 7 // Пн = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells: (string | null)[] = []
  for (let i = 0; i < startWeekday; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(toISO(new Date(year, month, d)))

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto space-y-4">
        {/* Кнопка перехода к новой записи */}
        <button
          onClick={async () => {
          const { data: { user } } = await supabase.auth.getUser()
          if (!user) return
          const now = new Date()
          const date = toISO(now)
          const time = now.toTimeString().slice(0, 5)
          const { data, error } = await supabase
            .from('entries')
            .insert({ user_id: user.id, date, time })
            .select('id')
            .single()
          if (error) return alert(error.message)
          window.location.href = `/calendar/${data.id}`
        }}
          className="w-full bg-blue-500 text-white py-3 rounded-2xl font-semibold"
        >
          + Новая запись
        </button>
        {/* Календарь */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => shiftMonth(-1)} className="text-2xl px-3 py-1">←</button>
            <p className="font-semibold">{MONTHS[month]} {year}</p>
            <button onClick={() => shiftMonth(1)} className="text-2xl px-3 py-1">→</button>
          </div>
          <div className="grid grid-cols-7 text-center text-xs text-gray-400 mb-1">
            {WEEKDAYS.map(w => <div key={w}>{w}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((iso, i) => (
              <button
                key={i}
                disabled={!iso}
                onClick={() => iso && selectDate(iso)}
                className={`aspect-square rounded-lg text-sm ${
                  !iso ? '' :
                  iso === selectedDate ? 'bg-blue-500 text-white' :
                  iso === toISO(new Date()) ? 'bg-blue-50 text-blue-600' :
                  'hover:bg-gray-100'
                }`}
              >
                {iso ? Number(iso.slice(-2)) : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Выбор даты вручную (для быстрого перехода) */}
        <input type="date" value={selectedDate}
          onChange={e => selectDate(e.target.value)}
          className="w-full border rounded-lg p-3" />

        {/* Записи дня */}
        {entries.length === 0 && <p className="text-gray-500 text-sm">Записей нет</p>}
        {entries.map(e => (
          <div key={e.id} className="bg-white rounded-2xl shadow-sm p-4 space-y-1">
            <p className="font-semibold">{e.time || '—'} · {e.events?.name || e.event_custom_text || 'Событие'}</p>
            <p className="text-sm text-gray-600">
              До: KP {e.kp_before ?? '—'}, давл. {e.pressure_before ?? '—'}, пульс {e.pulse_before ?? '—'}, HRV {e.hrv_before ?? '—'}
            </p>
            <p className="text-sm text-gray-600">
              После: KP {e.kp_after ?? '—'}, давл. {e.pressure_after ?? '—'}, пульс {e.pulse_after ?? '—'}, HRV {e.hrv_after ?? '—'}
            </p>
            {e.notes && <p className="text-sm text-gray-500">{e.notes}</p>}
          </div>
        ))}

      </div>
    </main>
  )
}
