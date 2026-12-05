import { FormEvent, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react'
import api, { apiErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: 'Süper Yönetici',
  HQ_ADMIN: 'Merkez Yönetici',
  RISK_ADMIN: 'Risk Yöneticisi',
  AUDITOR: 'Baş Denetçi',
  DEALER_MANAGER: 'Bayi Müdürü',
  DEALER_OPERATOR: 'Bayi Operatörü',
}

export default function AccountSecurityPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') === '2fa' ? '2fa' : 'password'
  const [activeTab, setActiveTab] = useState<'password' | '2fa'>(initialTab)

  // Password change state
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)
  const [pwMsg, setPwMsg] = useState<string | null>(null)
  const [pwError, setPwError] = useState<string | null>(null)

  // 2FA preference (account owner enables/disables; default OFF for direct login)
  const storageKey = user ? `pg_2fa_enabled_${user.email.toLowerCase()}` : ''
  const [twofaEnabled, setTwofaEnabled] = useState<boolean>(false)
  const [twofaMsg, setTwofaMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!storageKey) return
    try {
      setTwofaEnabled(localStorage.getItem(storageKey) === 'true')
    } catch {
      setTwofaEnabled(false)
    }
  }, [storageKey])

  const toggleTwofa = () => {
    if (!storageKey) return
    const next = !twofaEnabled
    setTwofaEnabled(next)
    try {
      localStorage.setItem(storageKey, next ? 'true' : 'false')
    } catch {}
    setTwofaMsg(
      next
        ? 'İki adımlı doğrulama etkinleştirildi. Bir sonraki girişte parolanın ardından tek kullanımlık doğrulama kodu istenecektir.'
        : 'İki adımlı doğrulama kapatıldı. Hesabınıza doğrudan e-posta ve parola ile giriş yapabilirsiniz.'
    )
  }

  useEffect(() => {
    const t = searchParams.get('tab')
    if (t === '2fa' || t === 'password') {
      setActiveTab(t)
    }
  }, [searchParams])

  const switchTab = (tab: 'password' | '2fa') => {
    setActiveTab(tab)
    setSearchParams({ tab }, { replace: true })
  }

  const passwordStrength = (() => {
    let score = 0
    if (newPassword.length >= 8) score += 1
    if (/[A-Z]/.test(newPassword)) score += 1
    if (/[0-9]/.test(newPassword)) score += 1
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1
    return score
  })()

  const requestPasswordToken = async () => {
    if (!user) return
    setPwError(null)
    setPwMsg(null)
    setPwLoading(true)
    try {
      const res = await api.post('/auth/forgot-password', {
        company_code: 'MEGA',
        email: user.email,
      })
      if (res.data?.dev_token) {
        setResetToken(res.data.dev_token)
        setPwMsg('Tek kullanımlık güvenlik anahtarı oluşturuldu ve forma aktarıldı. Yeni parolanızı belirleyebilirsiniz.')
      } else {
        setPwMsg('Güvenlik anahtarı kayıtlı e-posta adresinize gönderildi.')
      }
    } catch (err: unknown) {
      setPwError(apiErrorMessage(err, 'Güvenlik anahtarı üretilemedi.'))
    } finally {
      setPwLoading(false)
    }
  }

  const submitNewPassword = async (e: FormEvent) => {
    e.preventDefault()
    setPwError(null)
    setPwMsg(null)
    if (newPassword.length < 8) {
      setPwError('Yeni parola en az 8 karakter olmalıdır.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPwError('Girilen parolalar birbiriyle eşleşmiyor.')
      return
    }
    setPwLoading(true)
    try {
      await api.post('/auth/reset-password', {
        token: resetToken.trim(),
        new_password: newPassword,
      })
      setPwMsg('Parolanız başarıyla güncellendi ve denetim izine (PASSWORD_RESET_COMPLETED) işlendi.')
      setResetToken('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: unknown) {
      setPwError(apiErrorMessage(err, 'Parola güncellenemedi. Güvenlik anahtarının süresini kontrol edin.'))
    } finally {
      setPwLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header">
        <p className="kicker">Hesap Güvenliği</p>
        <h1>Parola ve İki Adımlı Doğrulama</h1>
        <p className="subtitle">
          Çalışma alanınızdan çıkmadan parolanızı yenileyin, tek kullanımlık doğrulama kodunuzu onaylayın ve oturum güvenliğinizi yönetin.
        </p>
      </div>

      {/* ══════════ 2-COLUMN WORKSPACE LAYOUT ══════════ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr] lg:items-start">
        {/* SOL: HESAP ÖZETİ & SEKMELER */}
        <aside className="space-y-4">
          <div className="panel p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-sm font-bold text-white">
                {user?.email?.[0]?.toUpperCase() || 'U'}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink-950">{user?.email?.split('@')[0]}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>
            </div>

            <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Yetki Rolü</dt>
                <dd className="font-semibold text-ink-950">{user ? roleLabels[user.role] || user.role : '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Kurum Kodu</dt>
                <dd className="font-mono font-semibold text-brand-700">MEGA</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">İki Adımlı Doğrulama</dt>
                <dd>
                  <span className={twofaEnabled ? 'badge-success' : 'badge-neutral'}>
                    {twofaEnabled ? 'Etkin' : 'Kapalı'}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="panel p-2 space-y-1">
            <button
              type="button"
              onClick={() => switchTab('password')}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left transition ${
                activeTab === 'password'
                  ? 'bg-ink-950 text-white font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <KeyRound className={`h-4 w-4 shrink-0 ${activeTab === 'password' ? 'text-copper-400' : 'text-slate-400'}`} />
              <div>
                <span className="block text-sm">Parola ve Gizlilik</span>
                <span className={`block text-xs ${activeTab === 'password' ? 'text-slate-300' : 'text-slate-500'}`}>
                  Güvenli parola yenileme
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => switchTab('2fa')}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left transition ${
                activeTab === '2fa'
                  ? 'bg-ink-950 text-white font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ShieldCheck className={`h-4 w-4 shrink-0 ${activeTab === '2fa' ? 'text-emerald-400' : 'text-slate-400'}`} />
              <div>
                <span className="block text-sm">İki Adımlı Doğrulama</span>
                <span className={`block text-xs ${activeTab === '2fa' ? 'text-slate-300' : 'text-slate-500'}`}>
                  6 haneli tek kullanımlık OTP
                </span>
              </div>
            </button>
          </div>
        </aside>

        {/* SAĞ: SEÇİLİ GÜVENLİK PANELİ */}
        <div className="panel p-6 sm:p-7">
          {activeTab === 'password' ? (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-ink-950">
                    <LockKeyhole className="h-5 w-5 text-brand-700" />
                    Parola Güncelleme & Gizlilik
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Önce tek kullanımlık doğrulama anahtarı üretin, ardından yeni parolanızı güvenle kaydedin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={requestPasswordToken}
                  disabled={pwLoading}
                  className="btn-secondary shrink-0 whitespace-nowrap px-4 py-2.5 text-sm"
                >
                  Güvenlik Anahtarı Üret
                </button>
              </div>

              {pwError && (
                <div className="alert-error" role="alert">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  <p className="text-sm">{pwError}</p>
                </div>
              )}

              {pwMsg && (
                <div className="alert-ok">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <p className="text-sm font-medium">{pwMsg}</p>
                </div>
              )}

              <form onSubmit={submitNewPassword} className="space-y-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Tek Kullanımlık Güvenlik Anahtarı *
                    </label>
                    {resetToken && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Anahtar Hazır
                      </span>
                    )}
                  </div>
                  <input
                    className="field font-mono text-sm"
                    placeholder="Yukarıdaki 'Güvenlik Anahtarı Üret' butonuna tıklayın..."
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Yeni Parola *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="field pr-11 text-sm"
                        placeholder="En az 8 karakter"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        aria-label={showPassword ? 'Parolayı gizle' : 'Parolayı göster'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Yeni Parola Tekrarı *
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="field text-sm"
                      placeholder="Parolayı tekrar girin"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    {confirmPassword && (
                      <p className={`mt-1 text-xs font-semibold ${newPassword === confirmPassword ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {newPassword === confirmPassword ? '✓ Parolalar eşleşiyor' : '✗ Parolalar eşleşmiyor'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Live Password Strength Meter */}
                {newPassword.length > 0 && (
                  <div className="rounded-xl border border-line bg-paper/60 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-600">Parola Gücü</span>
                      <span
                        className={`font-bold ${
                          passwordStrength <= 1
                            ? 'text-rose-600'
                            : passwordStrength === 2
                              ? 'text-amber-600'
                              : passwordStrength === 3
                                ? 'text-brand-700'
                                : 'text-emerald-700'
                        }`}
                      >
                        {passwordStrength <= 1 ? 'Zayıf' : passwordStrength === 2 ? 'Orta' : passwordStrength === 3 ? 'Güçlü' : 'Çok Güçlü'}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1.5 rounded-full transition-colors ${
                            passwordStrength >= lvl
                              ? passwordStrength <= 1
                                ? 'bg-rose-500'
                                : passwordStrength === 2
                                  ? 'bg-amber-500'
                                  : 'bg-brand-700'
                              : 'bg-line'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] font-medium">
                      <span className={newPassword.length >= 8 ? 'text-emerald-700' : 'text-slate-400'}>
                        {newPassword.length >= 8 ? '✓' : '○'} 8+ karakter
                      </span>
                      <span className={/[A-Z]/.test(newPassword) ? 'text-emerald-700' : 'text-slate-400'}>
                        {/[A-Z]/.test(newPassword) ? '✓' : '○'} Büyük harf
                      </span>
                      <span className={/[0-9]/.test(newPassword) ? 'text-emerald-700' : 'text-slate-400'}>
                        {/[0-9]/.test(newPassword) ? '✓' : '○'} Rakam
                      </span>
                      <span className={/[^A-Za-z0-9]/.test(newPassword) ? 'text-emerald-700' : 'text-slate-400'}>
                        {/[^A-Za-z0-9]/.test(newPassword) ? '✓' : '○'} Sembol
                      </span>
                    </div>
                  </div>
                )}

                {/* Strength bar */}
                {newPassword && (
                  <div className="space-y-1.5">
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4].map((level) => (
                        <span
                          key={level}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            passwordStrength >= level
                              ? passwordStrength >= 3
                                ? 'bg-emerald-500'
                                : 'bg-amber-500'
                              : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-slate-500">
                      Parola gücü:{' '}
                      <strong className="text-slate-800">
                        {passwordStrength <= 1 ? 'Zayıf' : passwordStrength === 2 ? 'Orta' : passwordStrength === 3 ? 'Güçlü' : 'Çok Güçlü'}
                      </strong>{' '}
                      (büyük harf, rakam ve özel karakter önerilir)
                    </p>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={pwLoading || !resetToken || !newPassword}
                    className="btn-primary px-6 py-3 text-sm"
                  >
                    {pwLoading ? 'Güncelleniyor...' : 'Parolayı Güvenle Güncelle'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-ink-950">
                    <Smartphone className="h-5 w-5 text-brand-700" />
                    İki Adımlı Doğrulama
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Oturum sahibi olarak hesabınız için ek giriş doğrulamasını buradan açabilir veya kapatabilirsiniz.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className={`text-sm font-semibold ${twofaEnabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {twofaEnabled ? 'Açık' : 'Kapalı'}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={twofaEnabled}
                    aria-label="İki adımlı doğrulamayı aç veya kapat"
                    onClick={toggleTwofa}
                    className={`appearance-switch ${twofaEnabled ? 'is-on' : ''}`}
                  >
                    <span />
                  </button>
                </div>
              </div>

              {twofaMsg && (
                <div className="alert-ok">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <p className="text-sm font-medium">{twofaMsg}</p>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-ink-950">
                  <UserCheck className="h-4 w-4 text-brand-700" />
                  Nasıl Çalışır?
                </div>
                <ul className="space-y-2 text-sm leading-6 text-slate-600">
                  <li>• <strong>Kapalıyken:</strong> E-posta ve parolanızla doğrudan çalışma alanına giriş yaparsınız.</li>
                  <li>• <strong>Açıldığında:</strong> Hesaba yeni giriş yapılırken parolanın ardından tek kullanımlık doğrulama kodu istenir.</li>
                  <li>• Bu ayarı yalnızca oturum sahibi kendi güvenlik panelinden değiştirebilir.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
