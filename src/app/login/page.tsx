import { login } from './actions'

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form action={login} className="bg-white p-6 rounded-2xl shadow-sm w-full max-w-sm space-y-4">
        <h1 className="text-xl font-bold">Вход</h1>
        <input name="email" type="email" placeholder="Email" required className="w-full border rounded-lg p-3" />
        <input name="password" type="password" placeholder="Пароль" required className="w-full border rounded-lg p-3" />
        <button type="submit" className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold">Войти</button>
      </form>
    </main>
  )
}