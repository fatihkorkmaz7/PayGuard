import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Landmark, Shield } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [companyCode, setCompanyCode] = useState('MEGA')
  const [email, setEmail] = useState('admin@megagross.com')
  const [password, setPassword] = useState('Admin123!')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(companyCode, email, password)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Giriş başarısız')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">PayGuard</h1>
            <p className="text-sm text-slate-500">Kurumsal Cüzdan Yönetimi</p>
          </div>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Şirket Kodu</label>
            <input className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" value={companyCode} onChange={(e) => setCompanyCode(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">E-posta</label>
            <input type="email" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Parola</label>
            <input type="password" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
          <button disabled={loading} className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white rounded-lg px-4 py-2.5 font-medium">
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>
        <div className="mt-6 flex items-start gap-2 text-xs text-slate-500">
          <Shield className="w-4 h-4 mt-0.5 text-slate-400" />
          <p>5 hatalı girişte hesap 15 dakika kilitlenir. Demo: MEGA / admin@megagross.com / Admin123!</p>
        </div>
        <div className="mt-4 flex justify-between text-xs">
          <a href="/reset-password" className="text-brand-700 hover:underline">Şifremi Unuttum</a>
          <a href="/verify-2fa" className="text-brand-700 hover:underline">2FA Doğrulama</a>
        </div>
      </div>
    </div>
  )
}
