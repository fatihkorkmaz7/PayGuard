import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Lock, ShieldCheck } from 'lucide-react'
import api, { apiErrorMessage } from '../api/client'
import AuthFrame from '../components/AuthFrame'

export default function ResetPasswordPage() {
  const [step, setStep] = useState<'request' | 'confirm'>('request')
  const [companyCode, setCompanyCode] = useState('MEGA')
  const [email, setEmail] = useState('admin@megagross.com')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const requestReset = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    setLoading(true)
    try {
      const res = await api.post('/auth/forgot-password', {
        company_code: companyCode.trim(),
        email: email.trim(),
      })
      setMsg(res.data.dev_token ? `Geliştirme Sıfırlama Tokenı hazır: ${res.data.dev_token}` : res.data.message)
      if (res.data.dev_token) setToken(res.data.dev_token)
      setStep('confirm')
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Sıfırlama bağlantısı oluşturulamadı.'))
    } finally {
      setLoading(false)
    }
  }

  const confirmReset = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    setLoading(true)
    try {
      await api.post('/auth/reset-password', {
        token: token.trim(),
        new_password: newPassword,
      })
      setMsg('Parolanız başarıyla güncellendi. Yeni parolanızla giriş yapabilirsiniz.')
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Parola güncellenemedi. Token süresi dolmuş olabilir.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthFrame
      title="Parola Sıfırlama"
      subtitle="Kayıtlı e-postanıza tek kullanımlık kriptografik sıfırlama jetonu üretilir."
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
          <div className="text-xs font-semibold leading-relaxed break-all">{msg}</div>
        </div>
      )}

      {step === 'request' ? (
        <form onSubmit={requestReset} className="space-y-4">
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
              Kayıtlı E-posta
            </label>
            <input
              type="email"
              className="field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full text-sm font-semibold py-3">
            {loading ? 'İstek Gönderiliyor...' : 'Sıfırlama Bağlantısı Oluştur'}
          </button>
        </form>
      ) : (
        <form onSubmit={confirmReset} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Sıfırlama Jetonu (Token)
            </label>
            <input
              className="field font-mono text-xs"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="UUID / Kriptografik Token"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Yeni Parola
            </label>
            <input
              type="password"
              minLength={8}
              className="field"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="En az 8 karakter"
              required
            />
            <p className="mt-1 text-[11px] text-slate-400">En az 8 karakter, harf ve rakam içermelidir.</p>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full text-sm font-semibold py-3">
            {loading ? 'Güncelleniyor...' : 'Yeni Parolayı Kaydet'}
          </button>

          <button
            type="button"
            onClick={() => setStep('request')}
            className="btn-ghost w-full text-xs font-medium py-2"
          >
            Yeni Kod İste
          </button>
        </form>
      )}

      <div className="mt-5 text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-600">
          <ArrowLeft className="h-3.5 w-3.5" /> Giriş Ekranına Dön
        </Link>
      </div>
    </AuthFrame>
  )
}
