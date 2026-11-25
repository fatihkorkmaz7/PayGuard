import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

export default function Verify2faPage() {
  const [companyCode, setCompanyCode] = useState('MEGA')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const requestCode = async () => {
    setError(null); setMsg(null)
    try {
      const res = await api.post('/auth/2fa/request', { company_code: companyCode, email })
      setMsg(res.data.dev_code ? `2FA kodu (dev): ${res.data.dev_code}` : res.data.message)
      if (res.data.dev_code) setCode(res.data.dev_code)
    } catch (e: any) { setError(e?.response?.data?.detail || 'Kod isteği başarısız') }
  }

  const verify = async () => {
    setError(null); setMsg(null)
    try {
      const res = await api.post('/auth/2fa/verify', { company_code: companyCode, email, code })
      localStorage.setItem('payguard_token', res.data.access_token)
      window.location.href = '/dashboard'
    } catch (e: any) { setError(e?.response?.data?.detail || 'Doğrulama başarısız') }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-4">
        <h1 className="text-xl font-semibold">2FA Doğrulama</h1>
        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
        {msg && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{msg}</div>}
        <input className="w-full border rounded-lg px-3 py-2" placeholder="Şirket Kodu" value={companyCode} onChange={(e) => setCompanyCode(e.target.value)} />
        <input className="w-full border rounded-lg px-3 py-2" placeholder="E-posta" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button onClick={requestCode} className="w-full bg-slate-800 text-white rounded-lg px-4 py-2.5">Kod İste</button>
        <input className="w-full border rounded-lg px-3 py-2" placeholder="6 haneli kod" value={code} onChange={(e) => setCode(e.target.value)} />
        <button onClick={verify} className="w-full bg-brand-600 text-white rounded-lg px-4 py-2.5">Doğrula ve Giriş Yap</button>
        <Link to="/login" className="block text-center text-sm text-brand-700 hover:underline">Girişe dön</Link>
      </div>
    </div>
  )
}
