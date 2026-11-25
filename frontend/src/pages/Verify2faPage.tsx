import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { apiErrorMessage } from '../api/client'
import AuthFrame from '../components/AuthFrame'

export default function Verify2faPage() {
  const [companyCode, setCompanyCode] = useState('MEGA')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const requestCode = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    try {
      const res = await api.post('/auth/2fa/request', { company_code: companyCode, email })
      setMsg(res.data.dev_code ? `Geliştirme kodu: ${res.data.dev_code}` : res.data.message)
      if (res.data.dev_code) setCode(res.data.dev_code)
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Kod isteği başarısız'))
    }
  }

  const verify = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    try {
      const res = await api.post('/auth/2fa/verify', { company_code: companyCode, email, code })
      localStorage.setItem('payguard_token', res.data.access_token)
      window.location.href = '/dashboard'
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Doğrulama başarısız'))
    }
  }

  return (
    <AuthFrame title="İki adım" subtitle="Önce kod isteyin, sonra 6 haneli kodu doğrulayın. Geliştirme ortamında kod yanıtta döner.">
      <form onSubmit={requestCode} className="space-y-4">
        {error && <div className="alert-error" role="alert">{error}</div>}
        {msg && <div className="alert-ok">{msg}</div>}
        <label className="block text-sm font-medium">
          Şirket kodu
          <input className="field mt-1.5" value={companyCode} onChange={(e) => setCompanyCode(e.target.value)} required />
        </label>
        <label className="block text-sm font-medium">
          E-posta
          <input type="email" className="field mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <button className="btn-ghost w-full" type="submit">Kod iste</button>
      </form>
      <form onSubmit={verify} className="mt-4 space-y-4">
        <label className="block text-sm font-medium">
          Doğrulama kodu
          <input className="field mt-1.5 tracking-[0.3em]" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} required />
        </label>
        <button className="btn-primary w-full" type="submit">Doğrula ve giriş yap</button>
      </form>
      <Link to="/login" className="mt-6 block text-center text-sm text-brand-700 hover:underline">Girişe dön</Link>
    </AuthFrame>
  )
}
