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
              className="field !border-[#172430]/15 !bg-[#F8FBFF] font-bold uppercase tracking-wide focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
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
              className="field !border-[#172430]/15 !bg-[#F8FBFF] focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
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
            <Link to="/reset-password" className="text-xs font-semibold text-[#1E40AF] hover:text-[#2563EB] hover:underline">
              Şifremi unuttum
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className="field !border-[#172430]/15 !bg-[#F8FBFF] pr-11 focus:!border-[#2563EB] focus:!ring-[#3B82F6]/20"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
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
          disabled={loading}
          className="inline-flex w-full items-center justify-center rounded-xl border border-[#60A5FA]/70 bg-gradient-to-r from-[#3B82F6] to-[#0EA5E9] py-3 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(59,130,246,0.4)] transition hover:-translate-y-0.5 hover:from-[#2563EB] hover:to-[#0284C7] disabled:cursor-not-allowed disabled:opacity-60"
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
      <div className="mt-5 border-t border-[#172430]/12 pt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#172430]">
            <Users className="h-3.5 w-3.5 text-[#1E40AF]" />
            Demo ekibiyle oturum aç
          </span>
          <span className="rounded-full border border-[#1E40AF]/15 bg-[#DCEBFE] px-2.5 py-0.5 text-xs font-semibold text-[#1E40AF]">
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
                    ? 'border-[#2563EB]/55 bg-[#DCEBFE]/80 shadow-sm ring-1 ring-[#3B82F6]/30'
                    : 'border-[#172430]/12 bg-[#EDF4FF]/65 hover:border-[#1E40AF]/30 hover:bg-[#E7F0FD]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="block truncate text-sm font-bold text-[#0C1118]">{member.name}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-[#1E40AF]" />}
                </div>
                <span className="mt-0.5 block truncate text-xs font-semibold text-[#1E40AF]">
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
      <div className="mt-4 flex items-center justify-between border-t border-[#172430]/10 pt-3.5 text-xs font-medium text-slate-500">
        <span>Doğrudan kurumsal oturum girişi aktif</span>
        <Link to="/reset-password" className="font-semibold text-[#1E40AF] hover:text-[#2563EB] hover:underline">
          Parola yenile →
        </Link>
      </div>
    </AuthFrame>
  )
}
