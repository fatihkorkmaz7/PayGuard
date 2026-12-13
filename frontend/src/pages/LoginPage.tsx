import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { apiErrorMessage } from '../api/client'
import AuthFrame from '../components/AuthFrame'

export default function LoginPage() {
  const { verifyCompany, login } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState<1 | 2>(1)
  const [companyCode, setCompanyCode] = useState('')
  const [companyPasscode, setCompanyPasscode] = useState('')
  const [verifiedCompanyName, setVerifiedCompanyName] = useState<string | null>(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [showCompanyPasscode, setShowCompanyPasscode] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleVerifyCompany = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const result = await verifyCompany(companyCode.trim(), companyPasscode)
      setCompanyCode(result.company_code)
      setVerifiedCompanyName(result.company_name)
      setStep(2)
    } catch (err: unknown) {
      setError(
        apiErrorMessage(
          err,
          'Kurum doğrulaması başarısız. Şirket kodu ve 16 haneli şirket özel parolasını kontrol edin.'
        )
      )
    } finally {
      setLoading(false)
    }
  }

  const handleUserLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(companyCode.trim(), companyPasscode, email.trim(), password)
      navigate('/dashboard')
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Yetkili girişi başarısız. E-posta adresinizi ve parolanızı kontrol edin.'))
    } finally {
      setLoading(false)
    }
  }

  const handleBackToCompanyStep = () => {
    setStep(1)
    setError(null)
    setPassword('')
  }

  return (
    <AuthFrame
      title="Çalışma Alanına Giriş"
      subtitle="İki adımlı kurumsal doğrulama ile güvenli oturum başlatın."
    >
      {/* 2-Step Progress Bar */}
      <div className="mb-5 grid grid-cols-2 gap-2.5">
        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            step === 1
              ? 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#1E3A8A]'
              : 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
          }`}
        >
          {step > 1 ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-[11px] font-bold text-white">
              1
            </span>
          )}
          <span className="truncate">Kurum Doğrulama</span>
        </div>

        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            step === 2
              ? 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#1E3A8A]'
              : 'border-slate-200/80 bg-slate-50/70 text-slate-400'
          }`}
        >
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
              step === 2 ? 'bg-[#2563EB] text-white' : 'bg-slate-200 text-slate-500'
            }`}
          >
            2
          </span>
          <span className="truncate">Yetkili Girişi</span>
        </div>
      </div>

      {error && (
        <div className="alert-error mb-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div className="text-xs leading-relaxed">{error}</div>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleVerifyCompany} className="space-y-4" autoComplete="off">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Building2 className="h-3.5 w-3.5 text-slate-400" />
              Şirket Kodu
            </label>
            <input
              className="field !border-[#172430]/15 !bg-[#F8FBFF] font-bold uppercase tracking-wide focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
              name="company_code"
              autoComplete="off"
              value={companyCode}
              onChange={(e) => setCompanyCode(e.target.value.toUpperCase())}
              placeholder="Şirket kodunuzu girin"
              required
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                Şirket Özel Parolası
              </label>
              <span className="text-[11px] font-medium text-slate-400">16 Karakter</span>
            </div>
            <div className="relative">
              <input
                type={showCompanyPasscode ? 'text' : 'password'}
                className="field !border-[#172430]/15 !bg-[#F8FBFF] pr-11 font-mono tracking-wider focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
                name="company_passcode"
                autoComplete="off"
                value={companyPasscode}
                onChange={(e) => setCompanyPasscode(e.target.value)}
                placeholder="16 haneli şirket özel parolası"
                required
              />
              <button
                type="button"
                onClick={() => setShowCompanyPasscode((visible) => !visible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-[#DCEBFE]/70 hover:text-[#1E40AF]"
                aria-label={showCompanyPasscode ? 'Şirket parolasını gizle' : 'Şirket parolasını göster'}
              >
                {showCompanyPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !companyCode.trim() || !companyPasscode}
            className="btn-primary mt-2 w-full justify-center py-3 text-sm font-semibold"
          >
            {loading ? (
              'Kurum Doğrulanıyor...'
            ) : (
              <>
                Kurumu Doğrula ve Devam Et
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleUserLogin} className="space-y-4" autoComplete="off">
          {/* Verified company badge */}
          <div className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <div className="leading-tight">
                <p className="text-xs font-bold text-emerald-950">{verifiedCompanyName || companyCode}</p>
                <p className="text-[11px] font-medium text-emerald-700">Kurum kodu: {companyCode}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleBackToCompanyStep}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Değiştir
            </button>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              Yetkili E-posta Adresi
            </label>
            <input
              type="email"
              className="field !border-[#172430]/15 !bg-[#F8FBFF] focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
              name="email"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yetkili@sirketiniz.com"
              required
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                Yetkili Parolası
              </label>
              <Link
                to="/reset-password"
                className="text-xs font-semibold text-[#1E40AF] hover:text-[#2563EB] hover:underline"
              >
                Şifremi unuttum
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="field !border-[#172430]/15 !bg-[#F8FBFF] pr-11 focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
                name="password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Yetkili parolanızı girin"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-[#DCEBFE]/70 hover:text-[#1E40AF]"
                aria-label={showPassword ? 'Parolayı gizle' : 'Parolayı göster'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !email.trim() || !password}
            className="btn-primary mt-2 w-full justify-center py-3 text-sm font-semibold"
          >
            {loading ? (
              'Oturum Açılıyor...'
            ) : (
              <>
                Güvenli Oturum Aç
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}

      {/* Footer */}
      <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#1E40AF]" />
          2 Adımlı Kurumsal Doğrulama
        </span>
        <Link to="/reset-password" className="font-semibold text-[#1E40AF] hover:underline">
          Parola yenile →
        </Link>
      </div>
    </AuthFrame>
  )
}
