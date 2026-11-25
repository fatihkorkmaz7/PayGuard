import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Check, KeyRound, Lock, Mail, Shield, User, UserCheck, Users } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { apiErrorMessage } from '../api/client'
import AuthFrame from '../components/AuthFrame'

// Team members as requested by user
const teamMembers = [
  {
    name: 'Fatih Korkmaz',
    role: 'SUPER_ADMIN',
    roleTitle: 'Süper Yönetici',
    email: 'fatih.korkmaz@megagross.com',
    password: 'Admin123!',
    tag: 'Platform & Tüm Yetkiler',
    badge: 'bg-copper-50 text-copper-700 border-copper-200',
  },
  {
    name: 'Emre İleri',
    role: 'RISK_ADMIN',
    roleTitle: 'Risk Yöneticisi',
    email: 'emre.ileri@megagross.com',
    password: 'Risk123!',
    tag: 'Hız Limiti & Auto-Freeze',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    name: 'Ömer Faruk Karageriş',
    role: 'AUDITOR',
    roleTitle: 'Baş Denetçi',
    email: 'omer.karageris@megagross.com',
    password: 'Audit123!',
    tag: 'SHA-256 İzi & Mutabakat',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    name: 'Yusuf Dünya',
    role: 'DEALER_MANAGER',
    roleTitle: 'Bayi Müdürü',
    email: 'yusuf.dunya@megagross.com',
    password: 'Bayi123!',
    tag: 'Kadıköy Şube Cüzdanı',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    name: 'Yusuf Aykut',
    role: 'DEALER_OPERATOR',
    roleTitle: 'Bayi Operatörü',
    email: 'yusuf.aykut@megagross.com',
    password: 'Bayi123!',
    tag: 'Beşiktaş Şube Fon Transferi',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  {
    name: 'Mehmet Ünal',
    role: 'DEALER_OPERATOR',
    roleTitle: 'Normal Kullanıcı (Operatör)',
    email: 'mehmet.unal@megagross.com',
    password: 'Bayi123!',
    tag: 'Şişli Bomonti Şube Operatörü',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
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

  const applyTeamMember = (member: typeof teamMembers[0]) => {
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
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
            <div className="text-xs leading-relaxed">{error}</div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Şirket Kodu (Tenant Identifier)
          </label>
          <input
            className="field font-bold uppercase"
            autoComplete="organization"
            value={companyCode}
            onChange={(e) => setCompanyCode(e.target.value.toUpperCase())}
            placeholder="Örn: MEGA"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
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

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Parola
          </label>
          <input
            type="password"
            className="field"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full text-sm font-semibold py-3"
        >
          {loading ? (
            <span className="flex items-center gap-2">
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

      {/* ══════════ TEAM MEMBERS 1-CLICK SELECTOR ══════════ */}
      <div className="mt-6 pt-5 border-t border-line">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-brand-700" />
            Ekip Üyeleriyle Hızlı Oturum Aç
          </span>
          <span className="text-[10px] text-copper-600 font-semibold uppercase tracking-wide">
            1-Tık Seçim
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {teamMembers.map((member) => {
            const isSelected = selectedUser === member.email
            return (
              <button
                key={member.email}
                type="button"
                onClick={() => applyTeamMember(member)}
                className={`group relative text-left rounded-xl border p-2.5 transition-all text-xs ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50/50 shadow-sm ring-1 ring-brand-500'
                    : 'border-line bg-white hover:border-slate-300 hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink-950 block truncate text-xs">{member.name}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-brand-700 shrink-0" />}
                </div>
                <span className="block text-[11px] font-semibold text-brand-700 truncate mt-0.5">
                  {member.roleTitle}
                </span>
                <span className="block text-[10px] text-slate-400 truncate mt-0.5">
                  {member.email}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ══════════ FOOTER LINKS ══════════ */}
      <div className="mt-5 flex items-center justify-between border-t border-line/60 pt-4 text-xs font-medium">
        <Link to="/reset-password" className="text-brand-700 hover:text-brand-600 hover:underline">
          Şifremi unuttum
        </Link>
        <Link to="/verify-2fa" className="text-brand-700 hover:text-brand-600 hover:underline">
          2FA OTP ile doğrula
        </Link>
      </div>
    </AuthFrame>
  )
}
