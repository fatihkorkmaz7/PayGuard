import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { apiErrorMessage } from '../api/client'
import AuthFrame from '../components/AuthFrame'

const demos = [
  { label: 'Merkez', email: 'admin@megagross.com', password: 'Admin123!' },
  { label: 'Risk', email: 'risk@megagross.com', password: 'Risk123!' },
  { label: 'Denetçi', email: 'auditor@megagross.com', password: 'Audit123!' },
  { label: 'Bayi', email: 'bayi1@megagross.com', password: 'Bayi123!' },
]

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
      await login(companyCode.trim(), email.trim(), password)
      navigate('/dashboard')
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Giriş başarısız'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthFrame title="Giriş" subtitle="Şirket kodu, e-posta ve parola ile çalışma alanına bağlanın. Beş hatalı denemede hesap 15 dakika kilitlenir.">
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium">
          Şirket kodu
          <input className="field mt-1.5" autoComplete="organization" value={companyCode} onChange={(e) => setCompanyCode(e.target.value)} required />
        </label>
        <label className="block text-sm font-medium">
          E-posta
          <input type="email" className="field mt-1.5" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="block text-sm font-medium">
          Parola
          <input type="password" className="field mt-1.5" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <div className="alert-error" role="alert">{error}</div>}
        <button disabled={loading} className="btn-primary w-full">
          {loading ? 'Giriş yapılıyor...' : 'Giriş yap'}
        </button>
      </form>

      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Demo hesapları</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {demos.map((demo) => (
            <button
              key={demo.email}
              type="button"
              className="rounded-lg border border-line bg-white px-3 py-2 text-left text-sm hover:border-brand-600"
              onClick={() => {
                setEmail(demo.email)
                setPassword(demo.password)
                setCompanyCode('MEGA')
              }}
            >
              <span className="block font-medium">{demo.label}</span>
              <span className="block truncate text-xs text-slate-500">{demo.email}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex justify-between text-sm">
        <Link to="/reset-password" className="text-brand-700 hover:underline">Şifremi unuttum</Link>
        <Link to="/verify-2fa" className="text-brand-700 hover:underline">2FA doğrulama</Link>
      </div>
    </AuthFrame>
  )
}
