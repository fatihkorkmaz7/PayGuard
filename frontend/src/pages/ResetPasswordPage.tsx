import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

export default function ResetPasswordPage() {
  const [step, setStep] = useState<'request' | 'confirm'>('request')
  const [companyCode, setCompanyCode] = useState('MEGA')
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const requestReset = async () => {
    setError(null); setMsg(null)
    try {
      const res = await api.post('/auth/forgot-password', { company_code: companyCode, email })
      setMsg(res.data.dev_token ? `Reset token (dev): ${res.data.dev_token}` : res.data.message)
      if (res.data.dev_token) setToken(res.data.dev_token)
      setStep('confirm')
    } catch (e: any) { setError(e?.response?.data?.detail || 'İstek başarısız') }
  }

  const confirmReset = async () => {
    setError(null); setMsg(null)
    try {
      await api.post('/auth/reset-password', { token, new_password: newPassword })
      setMsg('Şifre güncellendi. Giriş yapabilirsiniz.')
    } catch (e: any) { setError(e?.response?.data?.detail || 'Şifre güncellenemedi') }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-4">
        <h1 className="text-xl font-semibold">Şifre Sıfırlama</h1>
        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
        {msg && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2 break-all">{msg}</div>}
        {step === 'request' ? (
          <>
            <input className="w-full border rounded-lg px-3 py-2" placeholder="Şirket Kodu" value={companyCode} onChange={(e) => setCompanyCode(e.target.value)} />
            <input className="w-full border rounded-lg px-3 py-2" placeholder="E-posta" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button onClick={requestReset} className="w-full bg-brand-600 text-white rounded-lg px-4 py-2.5">Sıfırlama Tokenı Oluştur</button>
          </>
        ) : (
          <>
            <input className="w-full border rounded-lg px-3 py-2" placeholder="Reset Token" value={token} onChange={(e) => setToken(e.target.value)} />
            <input type="password" className="w-full border rounded-lg px-3 py-2" placeholder="Yeni Parola (min 8)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <button onClick={confirmReset} className="w-full bg-brand-600 text-white rounded-lg px-4 py-2.5">Şifreyi Güncelle</button>
          </>
        )}
        <Link to="/login" className="block text-center text-sm text-brand-700 hover:underline">Girişe dön</Link>
      </div>
    </div>
  )
}
