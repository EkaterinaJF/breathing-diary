'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function NewEntryForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [form, setForm] = useState({
    date: '', time: '',   duration_hours: '', duration_minutes: '', event_id: '', event_custom_text: '',
    practice_id: '', kp_before: '', pressure_before: '', pulse_before: '', hrv_before: '',
    kp_after: '', pressure_after: '', pulse_after: '', hrv_after: '', notes: '',
  })
  const [events, setEvents] = useState<{id:string;name:string}[]>([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    const d = searchParams.get('date') || new Date().toISOString().split('T')[0]
    const t = new Date().toTimeString().slice(0, 5)
    setForm(prev => ({ ...prev, date: d, time: t }))
    supabase.from('events').select('id,name').eq('is_active', true).then(({ data }) => setEvents(data || []))
  }, [searchParams])

  function update(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function save() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.push('/login')

    const { error } = await supabase.from('entries').insert({
      user_id: user.id,
      date: form.date,
      time: form.time || null,
      duration_minutes: (Number(form.duration_hours) * 60) + Number(form.duration_minutes) || null,
      event_id: form.event_id || null,
      event_custom_text: form.event_id ? null : (form.event_custom_text || null),
      kp_before: form.kp_before ? Number(form.kp_before) : null,
      pressure_before: form.pressure_before ? Number(form.pressure_before) : null,
      pulse_before: form.pulse_before ? Number(form.pulse_before) : null,
      hrv_before: form.hrv_before ? Number(form.hrv_before) : null,
      kp_after: form.kp_after ? Number(form.kp_after) : null,
      pressure_after: form.pressure_after ? Number(form.pressure_after) : null,
      pulse_after: form.pulse_after ? Number(form.pulse_after) : null,
      hrv_after: form.hrv_after ? Number(form.hrv_after) : null,
      notes: form.notes || null,
    })
    if (error) setMessage(error.message)
    else router.push('/calendar')
  }

  const input = "w-full border rounded-lg p-2 text-sm"

  return (
    <main className="min-h-screen bg-violet-100 p-4">
      <div className="max-w-md mx-auto space-y-3 bg-white rounded-2xl shadow-sm p-4">
        <button
          onClick={() => router.push('/calendar')}
          className="text-sm text-purple-950 underline"
        >
          ← Назад в календарь
        </button>
        <h1 className="text-xl text-purple-950 font-bold">Новая запись</h1>
        <input type="date" value={form.date} onChange={e => update('date', e.target.value)} className={input} />
        <input type="time" value={form.time} onChange={e => update('time', e.target.value)} className={input} />
        <div className="flex items-center gap-2">
          <input type="number" min="0" max="24" placeholder="0" value={form.duration_hours} onChange={e => {
          let val = e.target.value;
          if (Number(val) > 24) val = '24';
          update('duration_hours', val);
        }} className={input} />
          <span className="text-sm text-gray-500">ч</span>
          
          <input type="number" min="0" max="59" placeholder="0" value={form.duration_minutes} onChange={e => {
            let val = e.target.value;
            if (Number(val) > 59) val = '59';
            update('duration_minutes', val);
          }} className={input} />
          <span className="text-sm text-gray-500">мин</span>
        </div>

        <select value={form.event_id} onChange={e => update('event_id', e.target.value)} className={input}>
          <option value="">— действие —</option>
          {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
        </select>
        {!form.event_id && (
          <input placeholder="Своё событие" value={form.event_custom_text} onChange={e => update('event_custom_text', e.target.value)} className={input} />
        )}

        <p className="text-xs text-gray-500">До</p>
        <div className="grid grid-cols-2 gap-2">
          <input placeholder="КП" value={form.kp_before} onChange={e => update('kp_before', e.target.value)} className={input} />
          <input 
            placeholder="120/80" 
            value={form.pressure_before} 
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
          <input placeholder="Пульс" value={form.pulse_before} onChange={e => update('pulse_before', e.target.value)} className={input} />
          <input placeholder="HRV" value={form.hrv_before} onChange={e => update('hrv_before', e.target.value)} className={input} />
        </div>

        <p className="text-xs text-gray-500">После</p>
        <div className="grid grid-cols-2 gap-2">
          <input placeholder="КП" value={form.kp_after} onChange={e => update('kp_after', e.target.value)} className={input} />
          <input 
            placeholder="120/80" 
            value={form.pressure_after} 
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
          <input placeholder="Пульс" value={form.pulse_after} onChange={e => update('pulse_after', e.target.value)} className={input} />
          <input placeholder="HRV" value={form.hrv_after} onChange={e => update('hrv_after', e.target.value)} className={input} />
        </div>

        <textarea placeholder="Комментарий" value={form.notes} onChange={e => update('notes', e.target.value)} className={input} rows={3} />

        {message && <p className="text-sm text-red-500">{message}</p>}
        <button onClick={save} className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold">Сохранить</button>
      </div>
    </main>
  )
}