'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Entry = Record<string, any>

export default function EditEntryPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [entry, setEntry] = useState<Entry | null>(null)
  const [message, setMessage] = useState('')
  const [events, setEvents] = useState<{id:string;name:string}[]>([])

  useEffect(() => {
    supabase.from('events').select('id,name').eq('is_active', true).then(({ data }) => setEvents(data || []))
  }, [])

  useEffect(() => {
    supabase.from('entries').select('*').eq('id', id).single().then(({ data }) => {
      if (!data) return;
      const totalMin = data.duration_minutes || 0;
      setEntry({
        ...data,
        duration_hours: Math.floor(totalMin / 60).toString(),
        duration_minutes: (totalMin % 60).toString(),
      });
    })
  }, [id])

  function update(field: string, value: string) {
    setEntry(prev => prev ? { ...prev, [field]: value } : prev)
  }

  async function save() {
    if (!entry) return
    const { error } = await supabase.from('entries').update({
      date: entry.date,
      time: entry.time || null,
      duration_minutes: (Number(entry.duration_hours) * 60) + Number(entry.duration_minutes) || null,
      event_id: entry.event_id || null,
      event_custom_text: entry.event_custom_text || null,
      kp_before: entry.kp_before || null,
      pressure_before: entry.pressure_before || null,
      pulse_before: entry.pulse_before || null,
      hrv_before: entry.hrv_before || null,
      kp_after: entry.kp_after || null,
      pressure_after: entry.pressure_after || null,
      pulse_after: entry.pulse_after || null,
      hrv_after: entry.hrv_after || null,
      notes: entry.notes || null,
      updated_at: new Date().toISOString(),
    }).eq('id', id)
    if (error) setMessage(error.message)
    else { setMessage('Сохранено'); router.push('/calendar') }
  }

  async function remove() {
    if (!confirm('Удалить запись?')) return
    await supabase.from('entries').delete().eq('id', id)
    router.push('/calendar')
  }

  if (!entry) return <p className="p-4">Загрузка...</p>

  const input = "w-full border rounded-lg p-2 text-sm"

  return (
    <main className="min-h-screen bg-violet-100 p-4">
      <div className="max-w-md mx-auto space-y-3 bg-white rounded-2xl shadow-sm p-4">
        <button
          onClick={() => router.push('/calendar')}
          className="text-sm text-purple-950 underline mb-4"
        >
          ← Назад в календарь
        </button>
        <h1 className="text-xl text-purple-950 font-bold">Запись</h1>
        <input type="date" value={entry.date || ''} onChange={e => update('date', e.target.value)} className={input} />
        <input type="time" value={entry.time || ''} onChange={e => update('time', e.target.value)} className={input} />
        <div className="flex items-center gap-2">
          <input type="number" min="0" max="24" placeholder="0" value={entry.duration_hours || ''} onChange={e => {
            let val = e.target.value;
            if (Number(val) > 24) val = '24';
            update('duration_hours', val);
          }} className={input} />
          <span className="text-sm text-gray-500">ч</span>
          
          <input type="number" min="0" max="59" placeholder="0" value={entry.duration_minutes || ''} onChange={e => {
            let val = e.target.value;
            if (Number(val) > 59) val = '59';
            update('duration_minutes', val);
          }} className={input} />
          <span className="text-sm text-gray-500">мин</span>
        </div>
        <select value={entry.event_id || ''} onChange={e => update('event_id', e.target.value)} className={input}>
          <option value="">— действие —</option>
          {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
        </select>
        {!entry.event_id && (
          <input placeholder="Свой вариант" value={entry.event_custom_text || ''} onChange={e => update('event_custom_text', e.target.value)} className={input} />
        )}

        <p className="text-xs text-gray-500">До</p>
        <div className="grid grid-cols-2 gap-2">
          <input placeholder="КП" value={entry.kp_before ?? ''} onChange={e => update('kp_before', e.target.value)} className={input} />
          <input 
            placeholder="120/80" 
            value={entry.pressure_before || ''} 
            onChange={e => {
              let val = e.target.value.replace(/[^0-9/]/g, '');
              if (val.length === 3 && !val.includes('/')) val += '/';
              const parts = val.split('/');
              if (parts[0] && Number(parts[0]) > 250) parts[0] = '250';
              if (parts[1] && Number(parts[1]) > 150) parts[1] = '150';
              update('pressure_before', parts.join('/'));
            }} 
            className={input} 
          />
          <input placeholder="Пульс" value={entry.pulse_before ?? ''} onChange={e => update('pulse_before', e.target.value)} className={input} />
          <input placeholder="HRV" value={entry.hrv_before ?? ''} onChange={e => update('hrv_before', e.target.value)} className={input} />
        </div>

        <p className="text-xs text-gray-500">После</p>
        <div className="grid grid-cols-2 gap-2">
          <input placeholder="КП" value={entry.kp_after ?? ''} onChange={e => update('kp_after', e.target.value)} className={input} />
          <input 
            placeholder="120/80" 
            value={entry.pressure_after || ''} 
            onChange={e => {
              let val = e.target.value.replace(/[^0-9/]/g, '');
              if (val.length === 3 && !val.includes('/')) val += '/';
              const parts = val.split('/');
              if (parts[0] && Number(parts[0]) > 250) parts[0] = '250';
              if (parts[1] && Number(parts[1]) > 150) parts[1] = '150';
              update('pressure_after', parts.join('/'));
            }} 
            className={input} 
          />
          <input placeholder="Пульс" value={entry.pulse_after ?? ''} onChange={e => update('pulse_after', e.target.value)} className={input} />
          <input placeholder="HRV" value={entry.hrv_after ?? ''} onChange={e => update('hrv_after', e.target.value)} className={input} />
        </div>

        <textarea placeholder="Комментарий" value={entry.notes || ''} onChange={e => update('notes', e.target.value)} className={input} rows={3} />

        {message && <p className="text-sm text-blue-600">{message}</p>}
        <button onClick={save} className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold">Сохранить</button>
        <button onClick={remove} className="w-full bg-red-100 text-red-600 py-2 rounded-lg text-sm">Удалить</button>
      </div>
    </main>
  )
}