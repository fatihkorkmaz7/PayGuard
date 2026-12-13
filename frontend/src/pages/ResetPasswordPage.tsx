import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldAlert } from 'lucide-react'
import AuthFrame from '../components/AuthFrame'
import { useLanguage } from '../i18n/LanguageContext'

export default function ResetPasswordPage() {
  const { lang } = useLanguage()
  const isEn = lang === 'en'

  return (
    <AuthFrame
      title={isEn ? 'Password & Access Support' : 'Parola ve Erişim Desteği'}
      subtitle={
        isEn
          ? 'Self-service password reset is disabled for enterprise security.'
          : 'Kurumsal güvenlik politikası gereği dışarıdan otomatik parola sıfırlama kapalıdır.'
      }
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-2xl border border-[#1E40AF]/20 bg-[#EFF6FF] p-4 text-sm text-[#1E3A8A]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#1E40AF]" />
          <div className="space-y-1.5 leading-relaxed">
            <p className="font-semibold">
              {isEn
                ? 'Please contact your system administrator.'
                : 'Lütfen sistem yöneticiniz ile iletişime geçiniz.'}
            </p>
            <p className="text-xs text-slate-600">
              {isEn
                ? 'Company access keys and authorized user passwords can only be reset or re-issued by your organization’s Super Admin after identity verification.'
                : 'Şirket özel parolaları ve yetkili kullanıcı şifreleri yalnızca kimlik doğrulaması sonrası kurumunuzun Süper Yöneticisi tarafından yenilenebilir.'}
            </p>
          </div>
        </div>

        <Link to="/login" className="btn-primary w-full justify-center py-3 text-sm font-semibold">
          <ArrowLeft className="h-4 w-4" />
          {isEn ? 'Back to Sign In' : 'Giriş Ekranına Dön'}
        </Link>
      </div>
    </AuthFrame>
  )
}
