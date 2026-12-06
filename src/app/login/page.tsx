'use client'
import { useState } from 'react'
import { login, signup } from './actions'

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false)

  return (
    <main className="min-h-screen flex items-center justify-center bg-violet-100 p-4">
      <form
        action={isSignUp ? signup : login}
        className="bg-white p-6 rounded-2xl shadow-sm w-full max-w-sm space-y-4"
      >
        <h1 className="text-xl text-purple-950 font-bold">{isSignUp ? 'Регистрация' : 'Вход'}</h1>
        <input name="email" type="email" placeholder="Email" required className="w-full border rounded-lg p-3" />
        <input name="password" type="password" placeholder="Пароль" required className="w-full border rounded-lg p-3" />
        
        <button type="submit" className="w-full bg-purple-700 text-white py-3 rounded-lg font-semibold">
          {isSignUp ? 'Зарегистрироваться' : 'Войти'}
        </button>
        
        <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-sm text-purple-950 underline">
          {isSignUp ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
        </button>
      </form>
    </main>
  )
}