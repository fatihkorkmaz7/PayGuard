import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Check, Eye, EyeOff, Users } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { apiErrorMessage } from '../api/client'
import AuthFrame from '../components/AuthFrame'

const teamMembers = [
  {
    name: 'Fatih Korkmaz',
    role: 'SUPER_ADMIN',
    roleTitle: 'Süper Yönetici',
    email: 'fatih.korkmaz@megagross.com',
    password: 'Admin123!',
  },
  {
    name: 'Emre İleri',
    role: 'RISK_ADMIN',
    roleTitle: 'Risk Yöneticisi',
    email: 'emre.ileri@megagross.com',
    password: 'Risk123!',
  },
  {
    name: 'Ömer Faruk Karageriş',
    role: 'AUDITOR',
    roleTitle: 'Baş Denetçi',
    email: 'omer.karageris@megagross.com',
    password: 'Audit123!',
  },
  {
    name: 'Yusuf Dünya',
    role: 'DEALER_MANAGER',
    roleTitle: 'Bayi Müdürü',
    email: 'yusuf.dunya@megagross.com',
    password: 'Bayi123!',
  },
  {
    name: 'Yusuf Aykut',
    role: 'DEALER_OPERATOR',
    roleTitle: 'Bayi Operatörü',
    email: 'yusuf.aykut@megagross.com',
    password: 'Bayi123!',
  },
  {
    name: 'Furkan Mehmet Ünal',
    role: 'DEALER_OPERATOR',
    roleTitle: 'Normal Kullanıcı',
    email: 'furkan.unal@megagross.com',
    password: 'Bayi123!',
  },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [companyCode, setCompanyCode] = useState('MEGA')
  const [email, setEmail] = useState('fatih.korkmaz@megagross.com')
  const [password, setPassword] = useState('Admin123!')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedUser, setSelectedUser] = useState<string>('fatih.korkmaz@megagross.com')
  const [showPassword, setShowPassword] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(companyCode.trim(), email.trim(), password)
      navigate('/dashboard')
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Giriş başarısız. Şirket kodu ve kullanıcı bilgilerinizi kontrol edin.'))
    } finally {
      setLoading(false)
    }
  }

  const applyTeamMember = (member: (typeof teamMembers)[0]) => {
    setCompanyCode('MEGA')
    setEmail(member.email)
    setPassword(member.password)
    setSelectedUser(member.email)
    setError(null)
  }

  return (
    <AuthFrame
      title="Çalışma Alanına Giriş"
      subtitle="Şirket kodu, yetkili e-posta ve parolanızla güvenli oturum başlatın."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {error && (
          <div className="alert-error" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div className="text-xs leading-relaxed">
              {error}
              <p className="mt-1 text-rose-600/80">
                Şirket kodunun MEGA olduğuna ve seçtiğiniz hesabın parolasını kullandığınıza emin olun.
              </p>
            </div>
          </div>
        )}

        <div className="grid gap-3.5 sm:grid-cols-[135px_1fr]">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Şirket Kodu
            </label>
            <input
              className="field font-bold uppercase tracking-wide"
              autoComplete="organization"
              value={companyCode}
              onChange={(e) => setCompanyCode(e.target.value.toUpperCase())}
              placeholder="MEGA"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Yetkili E-posta Adresi
            </label>
            <input
              type="email"
              className="field"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ad.soyad@megagross.com"
              required
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Parola
            </label>
            <Link to="/reset-password" className="text-xs font-semibold text-brand-700 hover:text-brand-600 hover:underline">
              Şifremi unuttum
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className="field pr-11"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label={showPassword ? 'Parolayı gizle' : 'Parolayı göster'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3 text-sm font-semibold"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Doğrulanıyor...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              Giriş Yap <ArrowRight className="h-4 w-4" />
            </span>
          )}
        </button>
      </form>

      {/* Demo Ekibi Hızlı Seçim */}
      <div className="mt-5 border-t border-slate-200/80 pt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
            <Users className="h-3.5 w-3.5 text-brand-700" />
            Demo ekibiyle oturum aç
          </span>
          <span className="rounded-full bg-copper-50 px-2.5 py-0.5 text-xs font-semibold text-copper-700">
            6 hesap
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {teamMembers.map((member) => {
            const isSelected = selectedUser === member.email
            return (
              <button
                key={member.email}
                type="button"
                onClick={() => applyTeamMember(member)}
                className={`group relative rounded-xl border px-3 py-2.5 text-left transition-all ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50/60 shadow-sm ring-1 ring-brand-500/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="block truncate text-sm font-bold text-ink-950">{member.name}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-brand-700" />}
                </div>
                <span className="mt-0.5 block truncate text-xs font-semibold text-brand-700">
                  {member.roleTitle}
                </span>
                <span className="mt-0.5 block truncate text-xs text-slate-500">
                  {member.email}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Alt Bilgi */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-500">
        <span>Doğrudan kurumsal oturum girişi aktif</span>
        <Link to="/reset-password" className="font-semibold text-brand-700 hover:text-brand-600 hover:underline">
          Parola yenile →
        </Link>
      </div>
    </AuthFrame>
  )
}
