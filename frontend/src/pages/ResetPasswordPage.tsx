import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { apiErrorMessage } from '../api/client'
import AuthFrame from '../components/AuthFrame'

export default function ResetPasswordPage() {
  const [step, setStep] = useState<'request' | 'confirm'>('request')
  const [companyCode, setCompanyCode] = useState('MEGA')
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const requestReset = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    try {
      const res = await api.post('/auth/forgot-password', { company_code: companyCode, email })
      setMsg(res.data.dev_token ? `Geliştirme tokenı hazır. Aşağıdaki alana yazıldı.` : res.data.message)
      if (res.data.dev_token) setToken(res.data.dev_token)
      setStep('confirm')
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'İstek başarısız'))
    }
  }

  const confirmReset = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    try {
      await api.post('/auth/reset-password', { token, new_password: newPassword })
      setMsg('Şifre güncellendi. Giriş yapabilirsiniz.')
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Şifre güncellenemedi'))
    }
  }

  return (
    <AuthFrame title="Şifre sıfırlama" subtitle="Hesap varsa kısa ömürlü bir token üretilir. Geliştirme modunda token ekranda gösterilir.">
      {error && <div className="alert-error mb-4" role="alert">{error}</div>}
      {msg && <div className="alert-ok mb-4 break-all">{msg}</div>}
      {step === 'request' ? (
        <form onSubmit={requestReset} className="space-y-4">
          <label className="block text-sm font-medium">
            Şirket kodu
            <input className="field mt-1.5" value={companyCode} onChange={(e) => setCompanyCode(e.target.value)} required />
          </label>
          <label className="block text-sm font-medium">
            E-posta
            <input type="email" className="field mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <button className="btn-primary w-full" type="submit">Sıfırlama bağlantısı oluştur</button>
        </form>
      ) : (
        <form onSubmit={confirmReset} className="space-y-4">
          <label className="block text-sm font-medium">
            Sıfırlama tokenı
            <input className="field mt-1.5" value={token} onChange={(e) => setToken(e.target.value)} required />
          </label>
          <label className="block text-sm font-medium">
            Yeni parola
            <input type="password" minLength={8} className="field mt-1.5" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          </label>
          <button className="btn-primary w-full" type="submit">Şifreyi güncelle</button>
        </form>
      )}
      <Link to="/login" className="mt-6 block text-center text-sm text-brand-700 hover:underline">Girişe dön</Link>
    </AuthFrame>
  )
}
