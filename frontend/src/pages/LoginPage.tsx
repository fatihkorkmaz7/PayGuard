import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { useLanguage } from '../i18n/LanguageContext'

export default function LoginPage() {
  const { verifyCompany, login } = useAuth()
  const { t } = useLanguage()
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
      setError(apiErrorMessage(err, t('login.errCompany')))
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
      setError(apiErrorMessage(err, t('login.errUser')))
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
    <AuthFrame title={t('login.title')} subtitle={t('login.subtitle')}>
      {/* 2-Step Progress Bar */}
      <div className="mb-5 grid grid-cols-2 gap-2">
        <div
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-[11px] font-semibold transition sm:justify-start sm:gap-2 sm:px-3 sm:text-xs ${
            step === 1
              ? 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#1E3A8A]'
              : 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
          }`}
        >
          {step > 1 ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-[10px] font-bold text-white sm:h-5 sm:w-5 sm:text-[11px]">
              1
            </span>
          )}
          <span className="whitespace-nowrap">{t('login.step1')}</span>
        </div>

        <div
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-[11px] font-semibold transition sm:justify-start sm:gap-2 sm:px-3 sm:text-xs ${
            step === 2
              ? 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#1E3A8A]'
              : 'border-slate-200/80 bg-slate-50/70 text-slate-400'
          }`}
        >
          <span
            className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold sm:h-5 sm:w-5 sm:text-[11px] ${
              step === 2 ? 'bg-[#2563EB] text-white' : 'bg-slate-200 text-slate-500'
            }`}
          >
            2
          </span>
          <span className="whitespace-nowrap">{t('login.step2')}</span>
        </div>
      </div>

      {error && (
        <div className="alert-error mb-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div className="text-xs leading-relaxed">
            <p className="font-semibold">{error}</p>
            <p className="mt-1 text-rose-700/90">
              {t(
                'login.contactAdmin',
                'Parolanızı unuttuysanız veya giriş sorunu yaşıyorsanız lütfen sistem yöneticiniz ile iletişime geçiniz.'
              )}
            </p>
          </div>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleVerifyCompany} className="space-y-4" autoComplete="off">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Building2 className="h-3.5 w-3.5 text-slate-400" />
              {t('login.companyCode')}
            </label>
            <input
              className="field !border-[#172430]/15 !bg-[#F8FBFF] font-bold uppercase tracking-wide focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
              name="company_code"
              autoComplete="off"
              value={companyCode}
              onChange={(e) => setCompanyCode(e.target.value.toUpperCase())}
              placeholder={t('login.companyCodePh')}
              required
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                {t('login.companyPasscode')}
              </label>
            </div>
            <div className="relative">
              <input
                type={showCompanyPasscode ? 'text' : 'password'}
                className="field !border-[#172430]/15 !bg-[#F8FBFF] pr-11 font-mono tracking-wider focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
                name="company_passcode"
                autoComplete="off"
                value={companyPasscode}
                onChange={(e) => setCompanyPasscode(e.target.value)}
                placeholder={t('login.companyPasscodePh')}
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
              t('login.verifying')
            ) : (
              <>
                {t('login.verifyBtn')}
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
                <p className="text-[11px] font-medium text-emerald-700">
                  {t('login.companyCodeLabel')} {companyCode}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleBackToCompanyStep}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t('login.changeCompany')}
            </button>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              {t('login.email')}
            </label>
            <input
              type="email"
              className="field !border-[#172430]/15 !bg-[#F8FBFF] focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
              name="email"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('login.emailPh')}
              required
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                {t('login.password')}
              </label>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="field !border-[#172430]/15 !bg-[#F8FBFF] pr-11 focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
                name="password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('login.passwordPh')}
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
              t('login.signingIn')
            ) : (
              <>
                {t('login.signInBtn')}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}

      {/* Footer */}
      <div className="mt-6 space-y-2 border-t border-slate-200/80 pt-4 text-[11px] text-slate-500 sm:text-xs">
        <div className="flex items-center gap-1.5 font-medium text-slate-600">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1E40AF]" />
          {t('login.footer2fa')}
        </div>
        <p className="leading-relaxed text-slate-500">
          {t(
            'login.contactAdmin',
            'Parola sıfırlama veya erişim sorunları için lütfen sistem yöneticiniz ile iletişime geçiniz.'
          )}
        </p>
      </div>
    </AuthFrame>
  )
}
