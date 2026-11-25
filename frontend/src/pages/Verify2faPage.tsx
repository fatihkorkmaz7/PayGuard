import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Mail, ShieldCheck } from 'lucide-react'
import api, { apiErrorMessage } from '../api/client'
import AuthFrame from '../components/AuthFrame'

export default function Verify2faPage() {
  const [companyCode, setCompanyCode] = useState('MEGA')
  const [email, setEmail] = useState('admin@megagross.com')
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loadingCode, setLoadingCode] = useState(false)
  const [loadingVerify, setLoadingVerify] = useState(false)

  const requestCode = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    setLoadingCode(true)
    try {
      const res = await api.post('/auth/2fa/request', { company_code: companyCode.trim(), email: email.trim() })
      setMsg(res.data.dev_code ? `Geliştirme Doğrulama Kodu: ${res.data.dev_code}` : res.data.message)
      if (res.data.dev_code) setCode(res.data.dev_code)
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Doğrulama kodu isteği başarısız oldu.'))
    } finally {
      setLoadingCode(false)
    }
  }

  const verify = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    setLoadingVerify(true)
    try {
      const res = await api.post('/auth/2fa/verify', {
        company_code: companyCode.trim(),
        email: email.trim(),
        code: code.trim(),
      })
      localStorage.setItem('payguard_token', res.data.access_token)
      window.location.href = '/dashboard'
    } catch (err: unknown) {
      setError(apiErrorMessage(err, '2FA doğrulaması başarısız. Kodu kontrol edin.'))
    } finally {
      setLoadingVerify(false)
    }
  }

  return (
    <AuthFrame
      title="İki Faktörlü Doğrulama"
      subtitle="Güvenliğiniz için SMS / TOTP 6 haneli tek kullanımlık şifrenizi girin."
    >
      {error && (
        <div className="alert-error mb-4" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
          <div className="text-xs leading-relaxed">{error}</div>
        </div>
      )}

      {msg && (
        <div className="alert-ok mb-4">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
          <div className="text-xs font-semibold leading-relaxed">{msg}</div>
        </div>
      )}

      {/* Step 1: Request Code */}
      <form onSubmit={requestCode} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Şirket Kodu
          </label>
          <input
            className="field"
            value={companyCode}
            onChange={(e) => setCompanyCode(e.target.value.toUpperCase())}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            E-posta Adresi
          </label>
          <input
            type="email"
            className="field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loadingCode} className="btn-secondary w-full text-xs font-semibold py-2.5">
          {loadingCode ? 'Kod Gönderiliyor...' : 'Doğrulama Kodu İste (SMS / Mail)'}
        </button>
      </form>

      {/* Step 2: Verify Code */}
      <form onSubmit={verify} className="mt-5 pt-5 border-t border-line space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            6 Haneli Doğrulama Kodu (OTP)
          </label>
          <input
            className="field font-mono text-center text-lg tracking-[0.4em] font-bold"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loadingVerify} className="btn-primary w-full text-sm font-semibold py-3">
          {loadingVerify ? (
            'Doğrulanıyor...'
          ) : (
            <span className="flex items-center justify-center gap-2">
              Doğrula ve Oturumu Başlat <ArrowRight className="h-4 w-4" />
            </span>
          )}
        </button>
      </form>

      <div className="mt-5 text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-600">
          <ArrowLeft className="h-3.5 w-3.5" /> Normal Giriş Ekranına Dön
        </Link>
      </div>
    </AuthFrame>
  )
}
