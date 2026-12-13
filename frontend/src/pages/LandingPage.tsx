import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  ClipboardCheck,
  Fingerprint,
  Gauge,
  Landmark,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react'
import PublicTurkeyMap from '../components/PublicTurkeyMap'
import { CheckList, Eyebrow, SectionHeading } from '../components/PublicUi'

const MODULES_TR = [
  {
    icon: Wallet,
    tag: '50+ ŞUBE VE CANLI BAKİYE',
    title: 'Bayi cüzdanları',
    text: 'Her ana şirket için izole çalışma alanında şube bakiyelerini, bloke tutarları ve aktif/dondurulmuş durumları tek merkezden izleyin.',
  },
  {
    icon: ArrowUpDown,
    tag: 'WHITELIST VE ÖN KONTROL',
    title: 'Kontrollü transfer',
    text: 'Serbest IBAN riskini kaldırın; bayiler yalnızca merkezin onayladığı izinli alıcılara canlı limit kontrolüyle transfer başlatsın.',
  },
  {
    icon: ClipboardCheck,
    tag: '50.000 ₺ EŞİK VE ÇİFT GÖZ',
    title: 'Maker–Checker onay',
    text: 'Yüksek tutarlı transferler otomatik bloke edilerek ikinci yetkilinin onayına düşer; başlatan kişi kendi talebini onaylayamaz.',
  },
  {
    icon: Fingerprint,
    tag: 'APPEND-ONLY VE SHA-256',
    title: 'Denetim ve mutabakat',
    text: 'Silinemez muhasebe defteri, Ters Kayıt (Reversal) akışı ve tek tıkla %0 sapmalı gün sonu mutabakatı ile tam şeffaflık sağlayın.',
  },
] as const

const MODULES_EN = [
  {
    icon: Wallet,
    tag: '50+ BRANCHES & LIVE BALANCES',
    title: 'Dealer wallets',
    text: 'Monitor branch balances, reserved funds, and active/frozen statuses from one central hub in an isolated corporate workspace.',
  },
  {
    icon: ArrowUpDown,
    tag: 'WHITELIST & PRE-CHECK',
    title: 'Controlled transfers',
    text: 'Eliminate arbitrary IBAN risk; dealers only transfer to HQ-approved Whitelist recipients with live limit verification.',
  },
  {
    icon: ClipboardCheck,
    tag: '₺50,000 THRESHOLD & DUAL CONTROL',
    title: 'Maker–Checker approval',
    text: 'High-value transfers are automatically reserved for a second approver; the initiator can never approve their own request.',
  },
  {
    icon: Fingerprint,
    tag: 'APPEND-ONLY & SHA-256',
    title: 'Audit & reconciliation',
    text: 'Ensure full transparency with an immutable ledger, Reversal workflow, and one-click 0% drift end-of-day reconciliation.',
  },
] as const

const FEATURE_SHOWCASES_TR = [
  {
    kicker: '01 · BAYİ AĞI VE CANLI BAKİYE YÖNETİMİ',
    title: 'Her şubenin cüzdanı, ortak bir finans standardında.',
    desc: 'Kurum bazlı veri izolasyonu sayesinde her şirket yalnızca kendi bayi ağını görür. Kullanılabilir bakiye, bloke tutar ve şehir bazlı dağılım tek panelde birleşir.',
    image: '/showcase/dealers.png',
    imageAlt: 'PayGuard bayi cüzdanları ve bakiye yönetimi ekranı',
    badge: 'Bayi Cüzdan Ağı',
    metric: '50+ Şube · 25+ Şehir',
    points: [
      'JWT tabanlı company_id ile tam şirket ve şube veri izolasyonu',
      'Tek tıkla şube dondurma, yeni bayi açma ve 3D Secure bakiye yükleme',
      'Toplu Dağıtım (Batch Top-Up) ile seçili şubelere atomik bütçe aktarımı',
    ],
  },
  {
    kicker: '02 · CANLI RİSK MOTORU VE MAKER–CHECKER KALKANI',
    title: 'Anormal işlem hızını ve limit aşımlarını para çıkmadan durdurun.',
    desc: 'Her transfer başlatılmadan önce senkron çalışan risk motoru; tekil tavan, günlük limit ve son 10 dakikadaki işlem sıklığını (Velocity) anında denetler.',
    image: '/showcase/approvals.png',
    imageAlt: 'PayGuard Maker–Checker çift kontrollü onay masası ekranı',
    badge: 'Çift Onay & Risk Motoru',
    metric: '10 dk / 5 İşlem',
    points: [
      '50.000 ₺ üzeri transferlerde otomatik bloke ve ikinci yetkili onayı',
      'Ardışık 3 ihlalde otomatik cüzdan dondurma (Auto-Freeze) koruması',
      '0 saniye kesintiyle droplist üzerinden canlı kural ve eşik güncelleme',
    ],
  },
  {
    kicker: '03 · SİLİNEMEZ DEFTER VE %0 SAPMALI MUTABAKAT',
    title: 'Kayıt silmeden Ters Kayıt ve kriptografik denetim izi.',
    desc: 'Geçmiş muhasebe kayıtları asla silinmez; hatalı işlemler Ters Kayıt (Reversal) ile dengelenir. SHA-256 hash zinciri tüm denetim kayıtlarının bütünlüğünü kanıtlar.',
    image: '/showcase/reports.png',
    imageAlt: 'PayGuard raporlama, ters kayıt ve SHA-256 mutabakat ekranı',
    badge: 'SHA-256 & Mutabakat',
    metric: '%0 Sapma Güvencesi',
    points: [
      'Append-only muhasebe defteri ve tek tıkla dijital dekont üretimi',
      'SHA-256 hash zinciri doğrulaması ile kırılmaz denetim izi',
      'Tüm şubelerde kuruşu kuruşuna gün sonu mutabakatı ve CSV dışa aktarım',
    ],
  },
] as const

const FEATURE_SHOWCASES_EN = [
  {
    kicker: '01 · DEALER NETWORK & LIVE BALANCE CONTROL',
    title: 'Every branch wallet unified under one financial standard.',
    desc: 'With company-level data isolation, each enterprise sees only its own dealer network. Available balances, reserved funds, and city distribution come together in one panel.',
    image: '/showcase/dealers.png',
    imageAlt: 'PayGuard dealer wallets and balance management screen',
    badge: 'Dealer Wallet Network',
    metric: '50+ Branches · 25+ Cities',
    points: [
      'Strict company & branch data isolation enforced via JWT company_id',
      'One-click branch freeze, dealer onboarding, and 3D Secure top-up',
      'Atomic budget distribution across selected branches via Batch Top-Up',
    ],
  },
  {
    kicker: '02 · LIVE RISK ENGINE & MAKER–CHECKER SHIELD',
    title: 'Stop abnormal velocity and limit breaches before funds move.',
    desc: 'Running synchronously before every transfer, the risk engine verifies single-tx caps, daily limits, and 10-minute transaction frequency (Velocity) in real time.',
    image: '/showcase/approvals.png',
    imageAlt: 'PayGuard Maker–Checker dual-control approval desk screen',
    badge: 'Dual Approval & Risk Engine',
    metric: '5 Tx / 10 Min',
    points: [
      'Automatic balance reservation and second-approver routing above ₺50,000',
      'Auto-Freeze wallet protection after 3 consecutive risk violations',
      'Zero-downtime live rule and threshold updates via instant dropdowns',
    ],
  },
  {
    kicker: '03 · IMMUTABLE LEDGER & 0% DRIFT RECONCILIATION',
    title: 'Reversal balancing without deletion and cryptographic audit trails.',
    desc: 'Past accounting entries are never deleted; errors are balanced via Reversal entries. The SHA-256 hash chain proves the integrity of every audit record.',
    image: '/showcase/reports.png',
    imageAlt: 'PayGuard reporting, reversal, and SHA-256 reconciliation screen',
    badge: 'SHA-256 & Reconciliation',
    metric: '0% Drift Guarantee',
    points: [
      'Append-only financial ledger with one-click digital receipt generation',
      'Tamper-evident audit trail verified via SHA-256 hash chain',
      'Penny-accurate end-of-day reconciliation across all branches and CSV export',
    ],
  },
] as const

const HOME_STEPS_TR = [
  {
    phase: 'KURULUM VE YETKİLENDİRME',
    title: 'Bayi ağınızı ve izinli alıcıları tanımlayın',
    text: 'Şubeleri, kullanıcı rollerini ve her bayinin para gönderebileceği Whitelist alıcı havuzunu merkezi yönetim ekranından yapılandırın.',
  },
  {
    phase: 'GÜNLÜK TRANSFER VE ONAY AKIŞI',
    title: 'Canlı ön kontrol ve çift onayla güvenle aktarın',
    text: 'Her transferde bakiye, limit ve Velocity kuralları senkron çalışır; eşik üstü tutarlar bloke edilerek Onay Masasına düşer.',
  },
  {
    phase: 'GÜN SONU DENETİM VE MUTABAKAT',
    title: 'Defter bütünlüğünü ve mutabakatı tek tıkla doğrulayın',
    text: 'SHA-256 denetim zincirini kontrol edin, tüm şubelerde %0 sapmalı gün sonu mutabakatı alın ve finans raporlarını dışa aktarın.',
  },
] as const

const HOME_STEPS_EN = [
  {
    phase: 'SETUP & AUTHORIZATION',
    title: 'Configure your dealer network and approved recipients',
    text: 'Set up branches, user roles, and the Whitelist recipient pool each dealer is allowed to transfer to from the central console.',
  },
  {
    phase: 'DAILY TRANSFERS & APPROVALS',
    title: 'Transfer safely with live pre-checks and dual control',
    text: 'Balance, limit, and Velocity rules run synchronously on every transfer; above-threshold amounts are reserved for the Approval Desk.',
  },
  {
    phase: 'END-OF-DAY AUDIT & RECONCILIATION',
    title: 'Verify ledger integrity and reconciliation in one click',
    text: 'Validate the SHA-256 audit chain, run 0% drift end-of-day reconciliation across all branches, and export financial reports.',
  },
] as const

export default function LandingPage() {
  const { lang, t } = useLanguage()
  const isEn = lang === 'en'
  const modules = isEn ? MODULES_EN : MODULES_TR
  const featureShowcases = isEn ? FEATURE_SHOWCASES_EN : FEATURE_SHOWCASES_TR
  const homeSteps = isEn ? HOME_STEPS_EN : HOME_STEPS_TR

  const [simAmount, setSimAmount] = useState(65000)
  const simStatus =
    simAmount > 150000
      ? {
          badge: isEn ? 'RISK ENGINE BLOCK' : 'RİSK MOTORU ENGELİ',
          title: isEn ? 'Single transaction cap (₺150,000) exceeded' : 'Tekil işlem tavanı (150.000 ₺) aşıldı',
          desc: isEn
            ? 'The transfer is blocked synchronously by the risk engine before funds move and logged to the audit trail.'
            : 'Transfer para çıkmadan önce senkron risk motoru tarafından durdurulur ve denetim kaydına yazılır.',
          tone: 'border-rose-300 bg-rose-50/90 text-rose-900',
          icon: AlertTriangle,
        }
      : simAmount >= 50000
        ? {
            badge: isEn ? 'MAKER–CHECKER DUAL APPROVAL' : 'MAKER–CHECKER ÇİFT ONAY',
            title: isEn ? 'Funds reserved and routed to Approval Desk' : 'Tutar bloke edilerek Onay Masasına düşer',
            desc: isEn
              ? 'Because the ₺50,000 threshold is exceeded, funds are reserved in the sender wallet awaiting a second Checker.'
              : '50.000 ₺ eşiği aşıldığı için gönderici bakiyesinde bloke edilir; farklı bir yetkili (Checker) onayı beklenir.',
            tone: 'border-amber-300 bg-amber-50/90 text-amber-900',
            icon: ClipboardCheck,
          }
        : {
            badge: isEn ? 'INSTANT ATOMIC SETTLEMENT' : 'ANINDA ATOMİK AKTARIM',
            title: isEn ? 'Instant transfer to Whitelist recipient' : 'İzinli alıcıya (Whitelist) anlık transfer',
            desc: isEn
              ? 'Amount is below threshold and passes all risk rules; settled in seconds with atomic row locking.'
              : 'Tutar eşik altında ve kurallara uygun; güvenli işlem kilidiyle saniyeler içinde tamamlanır.',
            tone: 'border-[#172430]/25 bg-[#DCEBFE] text-[#0C1118]',
            icon: CheckCircle2,
          }
  const SimIcon = simStatus.icon

  return (
    <>
      {/* ══════════ 1. ORTALANMIŞ HERO + BÜYÜK TAM GENİŞLİKLİ TÜRKİYE HARİTASI ══════════ */}
      <section
        className="relative overflow-hidden border-b border-[#172430]/10 bg-[#EDF4FF] bg-cover bg-center py-14 lg:py-20"
        style={{ backgroundImage: "url('/backgrounds/public-backdrop.svg')" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent via-[#D8E8FD]/75 to-[#D8E8FD]"
        />
        <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>{t('land.eyebrow')}</Eyebrow>
            <h1 className="mt-5 font-display text-4xl font-medium leading-[1.06] tracking-[-0.025em] text-slate-950 sm:text-5xl lg:text-[3.75rem]">
              {t('land.h1a')}{' '}
              <span className="text-[#1E40AF]">{t('land.h1b')}</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-[17px]">
              {t('land.sub')}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/login"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#0C1118] bg-[#172430] px-6 py-3 text-sm font-semibold text-[#EDF4FF] shadow-[0_10px_26px_-6px_rgba(12,17,24,0.45)] transition hover:-translate-y-0.5 hover:bg-[#1E3A5F]"
              >
                {t('land.ctaLogin')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/platform"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#172430]/25 bg-[#DCEBFE]/90 px-6 py-3 text-sm font-semibold text-[#0C1118] shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-[#172430]/50 hover:bg-[#C7DFFD]"
              >
                {t('land.ctaExplore')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Tam Ortalanmış Büyük Türkiye Haritası Vitrini */}
          <div className="relative mx-auto mt-12 max-w-[1180px]">
            <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-b from-brand-700/10 via-transparent to-slate-900/5 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-[#172430]/15 bg-[#F4F8FF]/80 shadow-[0_24px_70px_-24px_rgba(12,17,24,0.2)] backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#172430]/12 bg-[#E2EDFD]/75 px-5 py-3.5">
                <span className="inline-flex items-center gap-2.5 text-xs font-bold text-slate-900">
                  <Landmark className="h-4 w-4 text-[#1E40AF]" />
                  PayGuard <span className="font-medium text-slate-500">{t('land.mapTitle')}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/35 bg-[#DCEBFE] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#0369A1]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0284C7]" />
                  {t('land.mapBadge')}
                </span>
              </div>

              <div className="p-3 sm:p-4">
                <PublicTurkeyMap height={560} />
              </div>

              <div className="grid grid-cols-1 divide-y divide-[#172430]/10 border-t border-[#172430]/10 bg-[#E7F0FD]/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="px-6 py-4">
                  <strong className="block font-sans text-lg font-bold text-slate-950 tabular-nums">
                    {t('land.stat1Title')}
                  </strong>
                  <span className="text-xs text-slate-500">{t('land.stat1Sub')}</span>
                </div>
                <div className="px-6 py-4">
                  <strong className="block font-sans text-lg font-bold text-slate-950 tabular-nums">
                    {t('land.stat2Title')}
                  </strong>
                  <span className="text-xs text-slate-500">{t('land.stat2Sub')}</span>
                </div>
                <div className="px-6 py-4">
                  <strong className="block font-sans text-lg font-bold text-[#1E40AF] tabular-nums">
                    {isEn ? '0% Drift Guarantee' : '%0 Sapma Güvencesi'}
                  </strong>
                  <span className="text-xs text-slate-500">
                    {isEn ? 'SHA-256 hash chain & end-of-day reconciliation' : 'SHA-256 hash zinciri & gün sonu mutabakatı'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#172430]/10 bg-[#F4F8FF]/80 px-6 py-3.5 text-xs">
                <span className="inline-flex items-center gap-2 text-slate-600">
                  <Gauge className="h-4 w-4 text-[#1E40AF]" />
                  {isEn
                    ? 'All transfers are protected against double-spend and duplicate requests.'
                    : 'Tüm transferler çifte çekim ve mükerrer işlem korumasıyla güvence altındadır.'}
                </span>
                <Link
                  to="/surec"
                  className="inline-flex items-center gap-1.5 font-bold text-[#1E40AF] hover:text-[#1E3A5F]"
                >
                  {isEn ? 'Explore the 5-step process' : '5 adımlı süreci inceleyin'}{' '}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ 2. BİRBİRİNİ TAMAMLAYAN 4 MODÜL ══════════ */}
      <section className="border-b border-[#172430]/15 bg-[linear-gradient(180deg,#D8E8FD_0%,#E9F2FE_55%,#EDF4FF_100%)] py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow={isEn ? 'CONNECTED MODULES' : 'BİRBİRİNİ TAMAMLAYAN MODÜLLER'}
            title={
              isEn
                ? 'Every piece serves the same financial security workflow.'
                : 'Her parça aynı finansal güvenlik sürecine hizmet eder.'
            }
            desc={
              isEn
                ? 'Replace scattered bank portals and manual Excel reconciliations with a unified, step-by-step dealer treasury workflow.'
                : 'Dağınık banka ekranları ve manuel Excel mutabakatları yerine, bayi ağınızın tüm para hareketlerini birbirine bağlı adımlarla yönetin.'
            }
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((mod, index) => {
              const Icon = mod.icon
              return (
                <Link
                  key={mod.title}
                  to="/platform"
                  className="group flex flex-col rounded-2xl border border-[#172430]/15 bg-[#EBF3FE]/85 p-6 shadow-[0_6px_20px_-8px_rgba(12,17,24,0.12)] backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:border-[#172430]/40 hover:bg-[#DCEBFE] hover:shadow-[0_18px_40px_-18px_rgba(12,17,24,0.22)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#172430]/15 bg-[#DCEBFE] text-[#1E40AF] transition group-hover:bg-[#172430] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-300">0{index + 1}</span>
                  </div>
                  <span className="mt-5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#1E40AF]">
                    {mod.tag}
                  </span>
                  <h3 className="mt-1.5 text-lg font-semibold text-slate-950 group-hover:text-[#1E40AF]">
                    {mod.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{mod.text}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#1E40AF]">
                    {isEn ? 'Explore module' : 'Modülü inceleyin'}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════ 3. GENİŞ GÖRSELLİ EDİTORYAL ÖZELLİK VİTRİNİ ══════════ */}
      <section
        className="relative overflow-hidden border-y border-[#172430]/10 bg-[#EDF4FF] bg-cover bg-center py-20 lg:py-24"
        style={{ backgroundImage: "url('/backgrounds/public-backdrop.svg')" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#EDF4FF] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#D8E8FD] to-transparent"
        />
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow={isEn ? 'OPERATIONAL CLARITY & CONTROL' : 'OPERASYONEL NETLİK VE KONTROL'}
            title={
              isEn
                ? 'Process-driven, error-proof financial operations.'
                : 'Süreç odaklı, hataya kapalı finansal çalışma düzeni.'
            }
            desc={
              isEn
                ? 'PayGuard standardizes every transfer without slowing down your HQ finance team or branch managers.'
                : 'PayGuard, merkez finans ekibinizin ve bayi yöneticilerinizin günlük ödeme akışını yavaşlatmadan tüm transferleri standartlaştırır.'
            }
          />

          <div className="space-y-10">
            {featureShowcases.map((item, idx) => (
              <article
                key={item.title}
                className="grid items-center gap-8 overflow-hidden rounded-3xl border border-[#172430]/18 bg-[#E9F2FE]/85 p-6 shadow-[0_14px_38px_-14px_rgba(12,17,24,0.16)] backdrop-blur-md lg:grid-cols-[1.35fr_0.9fr] lg:gap-10 lg:p-8"
              >
                <div className={idx % 2 === 1 ? 'lg:order-2' : ''}>
                  <div className="overflow-hidden rounded-2xl border border-[#172430]/15 bg-[#E7F0FD]/70 shadow-sm">
                    <img src={item.image} alt={item.imageAlt} className="h-auto w-full object-cover" />
                    <div className="flex items-center justify-between border-t border-[#172430]/12 bg-[#EBF3FE]/90 px-5 py-3 text-xs">
                      <span className="font-semibold text-slate-600">{item.badge}</span>
                      <strong className="font-bold text-[#1E40AF]">{item.metric}</strong>
                    </div>
                  </div>
                </div>

                <div className={idx % 2 === 1 ? 'lg:order-1' : ''}>
                  <Eyebrow>{item.kicker}</Eyebrow>
                  <h3 className="mt-4 font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-slate-950 sm:text-[1.9rem]">
                    {item.title}
                  </h3>
                  <p className="mt-3.5 text-[15px] leading-7 text-slate-600">{item.desc}</p>
                  <div className="mt-6">
                    <CheckList items={item.points} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ 4. ÇALIŞMA SÜRECİ & ETKİLEŞİMLİ SİMÜLATÖR ══════════ */}
      <section className="bg-[linear-gradient(180deg,#D8E8FD_0%,#E9F2FE_45%,#EDF4FF_100%)] py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.95fr] lg:items-center lg:gap-14">
            <div>
              <Eyebrow>{isEn ? 'CONTINUOUS ALL-DAY CONTROL' : 'GÜN BOYU DEVAM EDEN KONTROL'}</Eyebrow>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.14] tracking-[-0.02em] text-slate-950 sm:text-[2.35rem]">
                {isEn
                  ? 'From manual reconciliation overhead to auditable steps.'
                  : 'Manuel mutabakat yükünden, takip edilebilir adımlara.'}
              </h2>
              <p className="mt-4 text-[15.5px] leading-7 text-slate-600">
                {isEn
                  ? 'From branch onboarding to end-of-day reconciliation, every finance manager, risk officer, and branch lead sees their exact permissions and next step.'
                  : 'Bayi açılışından gün sonu mutabakatına kadar her finans yöneticisi, risk uzmanı ve şube müdürü kendi yetki sınırını ve bir sonraki adımı net görür.'}
              </p>

              <div className="mt-7 overflow-hidden rounded-2xl border border-[#172430]/15 bg-[#F4F8FF]/75 shadow-[0_12px_32px_-16px_rgba(12,17,24,0.14)] backdrop-blur-md">
                <img
                  src="/showcase/transfer.png"
                  alt={isEn ? 'PayGuard live pre-check B2B transfer cockpit' : 'PayGuard canlı ön kontrollü B2B transfer kokpiti'}
                  className="h-auto w-full object-cover"
                />
                <div className="flex items-center justify-between border-t border-[#172430]/12 bg-[#EBF3FE]/90 px-5 py-3.5">
                  <div>
                    <strong className="block text-sm font-semibold text-slate-950">
                      {isEn ? 'Live Pre-Check Before Sending' : 'Göndermeden Önce Canlı Ön Kontrol'}
                    </strong>
                    <span className="text-xs text-slate-500">
                      {isEn
                        ? 'Balance, limits, Velocity, and Maker–Checker routing are verified instantly.'
                        : 'Bakiye, limit, Velocity ve Maker–Checker rotası transfer anında doğrulanır.'}
                    </span>
                  </div>
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1E40AF]" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {homeSteps.map((step, index) => (
                <div
                  key={step.title}
                  className="flex gap-5 rounded-2xl border border-[#172430]/14 bg-[#F4F8FF]/75 p-6 backdrop-blur-md transition hover:border-[#172430]/35 hover:bg-[#F4F8FF] hover:shadow-[0_12px_30px_-14px_rgba(12,17,24,0.14)]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#172430] font-mono text-sm font-bold text-white shadow-sm">
                    0{index + 1}
                  </span>
                  <div>
                    <small className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#1E40AF]">
                      {step.phase}
                    </small>
                    <h3 className="mt-1 text-lg font-semibold text-slate-950">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">{step.text}</p>
                  </div>
                </div>
              ))}

              <div className="pt-2">
                <Link
                  to="/surec"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#172430] transition hover:text-[#1E3A5F]"
                >
                  {isEn ? 'Explore the five-step workflow' : 'Beş adımlı çalışma sürecini inceleyin'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Etkileşimli Canlı Ön Kontrol & Risk Simülatörü */}
          <div className="mt-16 rounded-3xl border border-[#172430]/18 bg-[#E9F2FE]/90 p-6 shadow-[0_14px_40px_-16px_rgba(12,17,24,0.16)] backdrop-blur-md sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#172430]/20 bg-[#D8E8FD] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#172430]">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  {isEn ? 'INTERACTIVE PRE-CHECK SIMULATOR' : 'ETKİLEŞİMLİ ÖN KONTROL SİMÜLATÖRÜ'}
                </span>
                <h3 className="mt-3 font-display text-2xl font-medium tracking-[-0.02em] text-[#0C1118] sm:text-3xl">
                  {isEn
                    ? 'Test the live risk route by transfer amount.'
                    : 'Transfer tutarına göre risk rotasını canlı test edin.'}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#334155]">
                  {isEn
                    ? 'Move the slider or pick a preset amount to see how PayGuard triggers instant settlement, Maker–Checker reservation, or limit protection.'
                    : 'Kaydırıcıyı hareket ettirin veya hazır tutarları seçin; PayGuard’ın anlık aktarım, Maker–Checker blokesi ve limit korumasını nasıl devreye aldığını anında görün.'}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {[25000, 65000, 180000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSimAmount(preset)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold tabular-nums transition ${
                        simAmount === preset
                          ? 'bg-[#172430] text-[#EDF4FF] shadow-sm'
                          : 'border border-[#172430]/20 bg-[#DCEBFE] text-[#172430] hover:bg-[#C7DFFD]'
                      }`}
                    >
                      {preset.toLocaleString('tr-TR')} ₺
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-[#172430]/15 bg-[#EDF4FF]/90 p-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#334155]">
                    {isEn ? 'Simulated Amount' : 'Simülasyon Tutarı'}
                  </span>
                  <strong className="font-sans text-2xl font-bold text-[#0C1118] tabular-nums">
                    {simAmount.toLocaleString('tr-TR')} ₺
                  </strong>
                </div>

                <input
                  type="range"
                  min={5000}
                  max={220000}
                  step={5000}
                  value={simAmount}
                  onChange={(e) => setSimAmount(Number(e.target.value))}
                  aria-label={isEn ? 'Simulated transfer amount' : 'Transfer simülasyon tutarı'}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#C7DFFD] accent-[#172430]"
                />

                <div className={`flex items-start gap-3 rounded-xl border p-4 transition ${simStatus.tone}`}>
                  <SimIcon className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.12em]">
                      {simStatus.badge}
                    </span>
                    <strong className="mt-0.5 block text-sm font-bold">{simStatus.title}</strong>
                    <p className="mt-1 text-xs leading-5 opacity-90">{simStatus.desc}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
