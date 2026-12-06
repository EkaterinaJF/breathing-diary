'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type Item = { id: string; name: string }

export default function AdminPanel() {
  const [practices, setPractices] = useState<Item[]>([])
  const [events, setEvents] = useState<Item[]>([])
  const [newPractice, setNewPractice] = useState('')
  const [newEvent, setNewEvent] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    const { data: p } = await supabase.from('practices').select('id,name').order('name')
    const { data: e } = await supabase.from('events').select('id,name').order('name')
    setPractices(p || [])
    setEvents(e || [])
  }

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role !== 'admin') {
        setMessage('Доступ только для администратора')
        return
      }

      load()
    }
    init()
  }, [])

  async function addPractice() {
    if (!newPractice.trim()) return
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('practices').insert({ name: newPractice, created_by: user?.id })
    if (error) setMessage(error.message)
    else { setNewPractice(''); load() }
  }

  async function addEvent() {
    if (!newEvent.trim()) return
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('events').insert({ name: newEvent, created_by: user?.id })
    if (error) setMessage(error.message)
    else { setNewEvent(''); load() }
  }

    async function deleteItem(table: 'practices' | 'events', id: string) {
    if (!confirm('Удалить?')) return
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) setMessage(error.message)
    else load()
  }

  async function editItem(table: 'practices' | 'events', id: string, oldName: string) {
    const newName = prompt('Новое название:', oldName)
    if (!newName || newName === oldName) return
    const { error } = await supabase.from(table).update({ name: newName }).eq('id', id)
    if (error) setMessage(error.message)
    else load()
  }

  const input = "w-full border rounded-lg p-2 text-sm"
  if (message === 'Доступ только для администратора') {
    return <main className="p-4">{message}</main>
  }
  return (
    <main className="min-h-screen bg-violet-100 p-4">
      <div className="max-w-md mx-auto space-y-4">
        <h1 className="text-2xl text-purple-950 font-bold">Админ-панель</h1>
        <a href="/calendar" className="text-sm text-purple-800 underline">← Назад в календарь</a>
        {message && <p className="text-red-500 text-sm">{message}</p>}

        <div className="bg-white rounded-2xl shadow-sm p-4 space-y-2">
          <h2 className="font-semibold text-purple-950">Практики</h2>
          <div className="flex gap-2">
            <input value={newPractice} onChange={e => setNewPractice(e.target.value)} placeholder="Название" className={input} />
            <button onClick={addPractice} className="bg-purple-700 text-white px-4 rounded-lg">+</button>
          </div>
          <ul className="text-sm text-gray-700 space-y-1">
            {practices.map(p => (
              <li key={p.id} className="flex items-center justify-between">
                <span>• {p.name}</span>
                <span className="flex gap-2">
                  <button onClick={() => editItem('practices', p.id, p.name)} className="text-blue-500">✏️</button>
                  <button onClick={() => deleteItem('practices', p.id)} className="text-red-500">🗑️</button>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-4 space-y-2">
          <h2 className="font-semibold text-purple-950">События</h2>
          <div className="flex gap-2">
            <input value={newEvent} onChange={e => setNewEvent(e.target.value)} placeholder="Название" className={input} />
            <button onClick={addEvent} className="bg-purple-700 text-white px-4 rounded-lg">+</button>
          </div>
          <ul className="text-sm text-gray-700 space-y-1">
            {events.map(p => (
              <li key={p.id} className="flex items-center justify-between">
                <span>• {p.name}</span>
                <span className="flex gap-2">
                  <button onClick={() => editItem('events', p.id, p.name)} className="text-blue-500">✏️</button>
                  <button onClick={() => deleteItem('events', p.id)} className="text-red-500">🗑️</button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}