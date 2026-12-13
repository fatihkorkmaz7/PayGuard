import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Globe } from 'lucide-react'
import { applyDomTranslation } from './domTranslator'

export type Language = 'tr' | 'en'

const translations: Record<Language, Record<string, string>> = {
  tr: {
    // Public Nav
    'pub.brandTag': 'B2B FİNANS VE BAYİ CÜZDAN YÖNETİMİ',
    'pub.overview': 'Genel bakış',
    'pub.platform': 'Platform',
    'pub.product': 'Ürün görünümü',
    'pub.process': 'Süreç',
    'pub.security': 'Güvenlik',
    'pub.faq': 'SSS',
    'pub.workspace': 'Çalışma alanı',
    'pub.portalLogin': 'Portala giriş',

    // Landing Hero & Map
    'land.eyebrow': 'B2B FİNANS VE BAYİ CÜZDAN YÖNETİMİ',
    'land.h1a': 'Kontrollü transferler.',
    'land.h1b': 'Şeffaf bir bayi ağı.',
    'land.sub': 'Çok şubeli işletmelerde bayi cüzdan bakiyelerinden izinli B2B transferlere, çift onay süreçlerinden SHA-256 denetim zincirine kadar tüm finansal operasyonları tek merkezden yönetin.',
    'land.ctaLogin': 'Finans portalına giriş',
    'land.ctaExplore': 'Sistemi keşfedin',
    'land.mapTitle': '/ Türkiye Merkez & Bayi Ağı Haritası',
    'land.mapBadge': 'CANLI AĞ HARİTASI · 50 ŞUBE',
    'land.stat1Title': '50+ Şube · 25+ Şehir',
    'land.stat1Sub': 'Tek merkezden izlenen canlı bayi cüzdanları',
    'land.stat2Title': '50.000 ₺ Eşik',
    'land.stat2Sub': 'Otomatik Maker–Checker çift onay koruması',

    // AuthFrame
    'auth.platformSub': 'Finans Operasyon Platformu',
    'auth.heroTitle1': 'Finansal operasyonlarınız,',
    'auth.heroTitle2': 'kontrol altında.',
    'auth.heroDesc': 'Bayi bakiyeleri, çift kontrollü transfer onayları ve canlı risk kuralları tek, denetlenebilir kurumsal çalışma alanında.',
    'auth.hl1': 'Çift kontrollü transfer onayı',
    'auth.hl2': 'Rol tabanlı erişim yönetimi',
    'auth.hl3': 'İzlenebilir finans hareketleri',
    'auth.hl4': 'Güvenli oturum doğrulaması',
    'auth.statDealers': 'Bağlı bayi cüzdanı',
    'auth.statReconcile': 'Mutabakat sapması',
    'auth.statAudit': 'Değiştirilemez iz',
    'auth.footerSecurity': 'Oturumunuz kurum bazlı veri izolasyonu, iki adımlı doğrulama ve uçtan uca şifreli HTTPS bağlantısı ile korunur.',
    'auth.backHome': 'Ana sayfaya dön',
    'auth.secureAccess': 'Güvenli Erişim',

    // LoginPage (2-Step)
    'login.title': 'Çalışma Alanına Giriş',
    'login.subtitle': 'İki adımlı kurumsal doğrulama ile güvenli oturum başlatın.',
    'login.step1': 'Kurum Doğrulama',
    'login.step2': 'Yetkili Girişi',
    'login.companyCode': 'Şirket Kodu',
    'login.companyCodePh': 'Şirket kodunuzu girin',
    'login.companyPasscode': 'Şirket Özel Parolası',
    'login.companyPasscodeHint': '16 Karakter',
    'login.companyPasscodePh': 'Şirket özel parolasını girin',
    'login.verifyBtn': 'Kurumu Doğrula ve Devam Et',
    'login.verifying': 'Kurum Doğrulanıyor...',
    'login.companyCodeLabel': 'Kurum kodu:',
    'login.changeCompany': 'Değiştir',
    'login.email': 'Yetkili E-posta Adresi',
    'login.emailPh': 'yetkili@sirketiniz.com',
    'login.password': 'Yetkili Parolası',
    'login.passwordPh': 'Yetkili parolanızı girin',
    'login.forgotPassword': 'Şifremi unuttum',
    'login.signInBtn': 'Güvenli Oturum Aç',
    'login.signingIn': 'Oturum Açılıyor...',
    'login.footer2fa': '2 Adımlı Kurumsal Doğrulama',
    'login.resetPassword': 'Parola yenile →',
    'login.errCompany': 'Kurum doğrulaması başarısız. Şirket kodu ve 16 haneli şirket özel parolasını kontrol edin.',
    'login.errUser': 'Yetkili girişi başarısız. E-posta adresinizi ve parolanızı kontrol edin.',
    'login.contactAdmin': 'Parola sıfırlama veya erişim sorunları için lütfen sistem yöneticiniz ile iletişime geçiniz.',

    // Roles
    'role.SUPER_ADMIN': 'Süper Yönetici',
    'role.HQ_ADMIN': 'Merkez Yönetici',
    'role.RISK_ADMIN': 'Risk Yöneticisi',
    'role.AUDITOR': 'Baş Denetçi',
    'role.DEALER_MANAGER': 'Bayi Müdürü',
    'role.DEALER_OPERATOR': 'Bayi Operatörü',

    // Sidebar & Navigation
    'nav.group.main': 'Ana Menü',
    'nav.group.ops': 'İşlemler',
    'nav.group.gov': 'Yönetim',
    'nav.dashboard': 'Özet',
    'nav.company': 'Şirket Merkezi',
    'nav.dealers': 'Bayiler',
    'nav.transfer': 'Transfer',
    'nav.approvals': 'Onay Masası',
    'nav.topup': 'Bakiye Yükle',
    'nav.riskRules': 'Risk Kuralları',
    'nav.reports': 'Raporlar',
    'nav.security': 'Güvenlik',
    'nav.logout': 'Çıkış Yap',

    // Page Context Titles
    'page.sec.overview': 'Genel Bakış',
    'page.title.dashboard': 'Yönetici Özeti',
    'page.sec.network': 'Kurumsal Ağ',
    'page.title.company': 'Şirket Komuta Merkezi',
    'page.title.dealerDetail': 'Bayi Detay ve Cüzdan',
    'page.title.dealers': 'Bayiler ve Ağ Yönetimi',
    'page.sec.funds': 'Fon Hareketi',
    'page.title.transfer': 'B2B Bakiye Transferi',
    'page.title.approvals': 'Maker–Checker Onay Masası',
    'page.title.topup': 'Bakiye Yükleme ve Dağıtım',
    'page.sec.security': 'Güvenlik',
    'page.title.riskRules': 'Risk ve Fraud Kuralları',
    'page.sec.audit': 'Denetim',
    'page.title.reports': 'Raporlar, Mutabakat ve İz',
    'page.sec.account': 'Hesap',
    'page.title.accountSecurity': 'Güvenlik ve 2FA Ayarları',
    'page.title.default': 'B2B Finans Paneli',
  },
  en: {
    // Public Nav
    'pub.brandTag': 'B2B TREASURY & DEALER WALLET PLATFORM',
    'pub.overview': 'Overview',
    'pub.platform': 'Platform',
    'pub.product': 'Product',
    'pub.process': 'Process',
    'pub.security': 'Security',
    'pub.faq': 'FAQ',
    'pub.workspace': 'Workspace',
    'pub.portalLogin': 'Portal Sign In',

    // Landing Hero & Map
    'land.eyebrow': 'B2B TREASURY & DEALER WALLET MANAGEMENT',
    'land.h1a': 'Controlled transfers.',
    'land.h1b': 'A transparent dealer network.',
    'land.sub': 'Manage dealer wallet balances, whitelisted B2B transfers, dual-control approvals, and SHA-256 audit trails from a single command center.',
    'land.ctaLogin': 'Sign in to portal',
    'land.ctaExplore': 'Explore system',
    'land.mapTitle': '/ Turkey HQ & Dealer Network Map',
    'land.mapBadge': 'LIVE NETWORK MAP · 50 BRANCHES',
    'land.stat1Title': '50+ Branches · 25+ Cities',
    'land.stat1Sub': 'Live dealer wallets monitored from HQ',
    'land.stat2Title': '₺50,000 Threshold',
    'land.stat2Sub': 'Automatic Maker–Checker dual approval',

    // AuthFrame
    'auth.platformSub': 'Financial Operations Platform',
    'auth.heroTitle1': 'Your financial operations,',
    'auth.heroTitle2': 'under full control.',
    'auth.heroDesc': 'Dealer wallets, dual-control transfer approvals, and live risk rules in a single auditable enterprise workspace.',
    'auth.hl1': 'Dual-control transfer approvals',
    'auth.hl2': 'Role-based access control',
    'auth.hl3': 'Tamper-evident ledger & audit',
    'auth.hl4': 'Two-step session verification',
    'auth.statDealers': 'Connected dealer wallets',
    'auth.statReconcile': 'Reconciliation drift',
    'auth.statAudit': 'Immutable audit chain',
    'auth.footerSecurity': 'Your session is protected by company-level data isolation, two-step verification, and end-to-end encrypted HTTPS.',
    'auth.backHome': 'Back to home',
    'auth.secureAccess': 'Secure Access',

    // LoginPage (2-Step)
    'login.title': 'Workspace Sign In',
    'login.subtitle': 'Start a secure session with two-step enterprise verification.',
    'login.step1': 'Company Check',
    'login.step2': 'User Sign In',
    'login.companyCode': 'Company Code',
    'login.companyCodePh': 'Enter your company code',
    'login.companyPasscode': 'Company Access Key',
    'login.companyPasscodeHint': '16 Characters',
    'login.companyPasscodePh': 'Enter company access key',
    'login.verifyBtn': 'Verify Company & Continue',
    'login.verifying': 'Verifying Company...',
    'login.companyCodeLabel': 'Company code:',
    'login.changeCompany': 'Change',
    'login.email': 'Authorized Email Address',
    'login.emailPh': 'name@company.com',
    'login.password': 'Password',
    'login.passwordPh': 'Enter your password',
    'login.forgotPassword': 'Forgot password',
    'login.signInBtn': 'Sign In Securely',
    'login.signingIn': 'Signing In...',
    'login.footer2fa': '2-Step Enterprise Auth',
    'login.resetPassword': 'Reset password →',
    'login.errCompany': 'Company verification failed. Please check your company code and 16-character access key.',
    'login.errUser': 'Sign in failed. Please check your email and password.',
    'login.contactAdmin': 'For password resets or access issues, please contact your system administrator.',

    // Roles
    'role.SUPER_ADMIN': 'Super Admin',
    'role.HQ_ADMIN': 'HQ Admin',
    'role.RISK_ADMIN': 'Risk Admin',
    'role.AUDITOR': 'Chief Auditor',
    'role.DEALER_MANAGER': 'Dealer Manager',
    'role.DEALER_OPERATOR': 'Dealer Operator',

    // Sidebar & Navigation
    'nav.group.main': 'Main Menu',
    'nav.group.ops': 'Operations',
    'nav.group.gov': 'Governance',
    'nav.dashboard': 'Overview',
    'nav.company': 'Company Hub',
    'nav.dealers': 'Dealers',
    'nav.transfer': 'Transfers',
    'nav.approvals': 'Approval Desk',
    'nav.topup': 'Top-Up',
    'nav.riskRules': 'Risk Rules',
    'nav.reports': 'Reports',
    'nav.security': 'Security',
    'nav.logout': 'Sign Out',

    // Page Context Titles
    'page.sec.overview': 'Overview',
    'page.title.dashboard': 'Executive Summary',
    'page.sec.network': 'Enterprise Network',
    'page.title.company': 'Company Command Center',
    'page.title.dealerDetail': 'Dealer Detail & Wallet',
    'page.title.dealers': 'Dealers & Network Management',
    'page.sec.funds': 'Fund Movement',
    'page.title.transfer': 'B2B Balance Transfer',
    'page.title.approvals': 'Maker–Checker Approval Desk',
    'page.title.topup': 'Balance Top-Up & Distribution',
    'page.sec.security': 'Security',
    'page.title.riskRules': 'Risk & Fraud Rules',
    'page.sec.audit': 'Audit',
    'page.title.reports': 'Reports, Reconciliation & Trail',
    'page.sec.account': 'Account',
    'page.title.accountSecurity': 'Security & 2FA Settings',
    'page.title.default': 'B2B Finance Portal',
  },
}

type LanguageContextValue = {
  lang: Language
  setLang: (lang: Language) => void
  toggleLang: () => void
  t: (key: string, fallback?: string) => string
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('payguard_lang')
    return saved === 'en' ? 'en' : 'tr'
  })

  useEffect(() => {
    localStorage.setItem('payguard_lang', lang)
    document.documentElement.lang = lang
    applyDomTranslation(lang)

    if (lang !== 'en') return
    const root = document.getElementById('root')
    if (!root) return

    let rafId = 0
    const observer = new MutationObserver(() => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        applyDomTranslation('en')
      })
    })
    observer.observe(root, { childList: true, subtree: true, characterData: true })
    return () => {
      observer.disconnect()
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [lang])

  const setLang = (next: Language) => setLangState(next)
  const toggleLang = () => setLangState((prev) => (prev === 'tr' ? 'en' : 'tr'))
  const t = (key: string, fallback?: string) => translations[lang][key] ?? fallback ?? key

  const value = useMemo(() => ({ lang, setLang, toggleLang, t }), [lang])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLanguage()
  return (
    <div
      role="group"
      aria-label="Dil seçimi / Language selector"
      className={`inline-flex shrink-0 items-center rounded-full border border-[#172430]/15 bg-[#DCEBFE]/70 p-1 text-[11px] font-bold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-md ${className}`}
    >
      <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 shrink-0 text-[#1E40AF]" />
      <button
        type="button"
        onClick={() => setLang('tr')}
        className={`min-w-[30px] rounded-full px-2.5 py-1 transition-all duration-150 ${
          lang === 'tr'
            ? 'bg-[#172430] text-[#EDF4FF] shadow-[0_3px_10px_-2px_rgba(12,17,24,0.45)]'
            : 'text-[#334155] hover:bg-white/60 hover:text-[#0C1118]'
        }`}
      >
        TR
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`min-w-[30px] rounded-full px-2.5 py-1 transition-all duration-150 ${
          lang === 'en'
            ? 'bg-[#172430] text-[#EDF4FF] shadow-[0_3px_10px_-2px_rgba(12,17,24,0.45)]'
            : 'text-[#334155] hover:bg-white/60 hover:text-[#0C1118]'
        }`}
      >
        EN
      </button>
    </div>
  )
}
