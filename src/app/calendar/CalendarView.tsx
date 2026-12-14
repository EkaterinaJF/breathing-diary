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
function getDefaultPeriod() {
  const to = new Date()
  const from = new Date()
  from.setDate(to.getDate() - 29)
  return { from: toISO(from), to: toISO(to) }
}
export default function CalendarView() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [selectedDate, setSelectedDate] = useState('')
  const [viewDate, setViewDate] = useState<Date | null>(null)
  const [exportFrom, setExportFrom] = useState(() => getDefaultPeriod().from)
  const [exportTo, setExportTo] = useState(() => getDefaultPeriod().to)
  const [role, setRole] = useState<string | null>(null)

    useEffect(() => {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (!user) return
        supabase.from('profiles').select('role').eq('id', user.id).single()
          .then(({ data }) => setRole(data?.role || null))
      })
    }, [])

    useEffect(() => {
    const now = new Date()
    setSelectedDate(toISO(now))
    setViewDate(now)
    }, [])

  async function load() {
    if (!selectedDate) return
    const { data } = await supabase
      .from('entries').select('*, events(name)')
      .eq('date', selectedDate).order('time', { ascending: true })
    setEntries(data || [])
  }

  async function exportCSV() {
    if (!exportFrom || !exportTo) {
      alert('Укажите период: с и по')
      return
    }

  const { data, error } = await supabase
    .from('entries')
    .select('*, events(name), practices(name)')
    .gte('date', exportFrom)
    .lte('date', exportTo)
    .order('date', { ascending: true })
    .order('time', { ascending: true })

  if (error) { alert('Ошибка: ' + error.message); return }
  if (!data || data.length === 0) { alert('За этот период нет записей'); return }

  const headers = [
    'Дата', 'Время', 'Длительность', 'Событие', 'Практика',
    'КП до', 'Давление до', 'Пульс до', 'HRV до',
    'КП после', 'Давление после', 'Пульс после', 'HRV после',
    'Комментарий'
  ]

  const rows = data.map(e => [
    e.date.split('-').reverse().join('.'), 
    e.time ? String(e.time).slice(0, 5) : '',     e.duration_minutes ? `${Math.floor(e.duration_minutes / 60)}ч ${e.duration_minutes % 60}мин` : '',
    e.events?.name || e.event_custom_text || '',
    e.practices?.name || '',
    e.kp_before ?? '', e.pressure_before ?? '', e.pulse_before ?? '', e.hrv_before ?? '',
    e.kp_after ?? '', e.pressure_after ?? '', e.pulse_after ?? '', e.hrv_after ?? '',
    e.notes || ''
  ])

  const csvContent = [
    headers.join(';'),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
  ].join('\n')

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `diary_${exportFrom}_${exportTo}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}
  useEffect(() => { load() }, [selectedDate])

  function selectDate(iso: string) {
    setSelectedDate(iso)
    const d = new Date(iso + 'T00:00:00')
    setViewDate(new Date(d.getFullYear(), d.getMonth(), 1))
  }

  if (!viewDate) return null
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  
  function shiftMonth(delta: number) {
    setViewDate(new Date(year, month + delta, 1))
  }

  const firstDay = new Date(year, month, 1)
  const startWeekday = (firstDay.getDay() + 6) % 7 // Пн = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells: (string | null)[] = []
  for (let i = 0; i < startWeekday; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(toISO(new Date(year, month, d)))
  
    async function logout() {
  await supabase.auth.signOut()
  window.location.href = '/login'
  }

  return (
    <main className="min-h-screen bg-violet-100 p-4">
      <div className="max-w-md mx-auto space-y-4">
      <div className="flex justify-between items-center">
        {role === 'admin' ? (
          <a href="/admin" className="text-sm text-purple-950 underline">Админ-панель</a>
        ) : (
          <span></span> // пустой span нужен, чтобы кнопка "Выйти" всегда оставалась справа
        )}
        <button onClick={logout} className="text-sm text-fuchsia-600 underline">Выйти</button>
      </div>
        {/* Блок выгрузки */}
        <div className="bg-white rounded-2xl shadow-sm p-4 space-y-2">
          <p className="text-sm text-purple-950 font-semibold">Выгрузка за период</p>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={exportFrom} onChange={e => setExportFrom(e.target.value)} className="border rounded-lg p-2 text-sm" />
            <input type="date" value={exportTo} onChange={e => setExportTo(e.target.value)} className="border rounded-lg p-2 text-sm" />
          </div>
          <button onClick={exportCSV} className="w-full bg-fuchsia-700 text-white py-3 rounded-2xl font-semibold">
            Выгрузить в CSV
          </button>
        </div>
        {/* Кнопка перехода к новой записи */}
        <button
          onClick={() => {
            window.location.href = '/calendar/new?date=' + selectedDate
          }}
          className="w-full bg-purple-700 text-white py-3 rounded-2xl font-semibold"
        >
          + Новая запись
        </button>
        {/* Календарь */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => shiftMonth(-1)} className="text-2xl px-3 py-1">←</button>
            <p className="font-semibold text-purple-950">{MONTHS[month]} {year}</p>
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
                  iso === selectedDate ? 'bg-violet-300 text-white' :
                  iso === toISO(new Date()) ? 'bg-violet-50 text-violet-500' :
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
        {entries.length === 0 && <p className="text-purple-950 text-sm">Записей нет</p>}
        {entries.map(e => (
          <div
            key={e.id}
            onClick={() => window.location.href = `/calendar/${e.id}`}
            className="bg-white rounded-2xl shadow-sm p-4 space-y-1 cursor-pointer hover:shadow-md"
          >
            <p className="font-semibold text-purple-950">{e.time || '—'} · {e.events?.name || e.event_custom_text || 'Событие'}</p>

            {[
              e.kp_before !== null ? `КП ${e.kp_before}` : null,
              e.pressure_before !== null ? `давл. ${e.pressure_before}` : null,
              e.pulse_before !== null ? `пульс ${e.pulse_before}` : null,
              e.hrv_before !== null ? `HRV ${e.hrv_before}` : null,
            ].some(Boolean) && (
              <p className="text-sm text-purple-800">
                До: {[
                  e.kp_before !== null ? `КП ${e.kp_before}` : null,
                  e.pressure_before !== null ? `давл. ${e.pressure_before}` : null,
                  e.pulse_before !== null ? `пульс ${e.pulse_before}` : null,
                  e.hrv_before !== null ? `HRV ${e.hrv_before}` : null,
                ].filter(Boolean).join(', ')}
              </p>
            )}

            {[
              e.kp_after !== null ? `КП ${e.kp_after}` : null,
              e.pressure_after !== null ? `давл. ${e.pressure_after}` : null,
              e.pulse_after !== null ? `пульс ${e.pulse_after}` : null,
              e.hrv_after !== null ? `HRV ${e.hrv_after}` : null,
            ].some(Boolean) && (
              <p className="text-sm text-purple-800">
                После: {[
                  e.kp_after !== null ? `КП ${e.kp_after}` : null,
                  e.pressure_after !== null ? `давл. ${e.pressure_after}` : null,
                  e.pulse_after !== null ? `пульс ${e.pulse_after}` : null,
                  e.hrv_after !== null ? `HRV ${e.hrv_after}` : null,
                ].filter(Boolean).join(', ')}
              </p>
            )}

            {e.notes && <p className="text-sm text-purple-700">{e.notes}</p>}
          </div>
        ))}

      </div>
    </main>
  )
}
