import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Eyebrow, PageHero } from '../components/PublicUi'
import { useLanguage } from '../i18n/LanguageContext'

const STEPS_TR = [
  {
    phase: '01 · KURULUM VE BAYİ AĞI',
    title: 'Şirket yapısını ve bayi cüzdanlarını tanımlayın',
    text: 'Ana şirket çalışma alanınızı oluşturun, bağlı şubeleri ve 6 farklı kurumsal rolü (Süper Yönetici, Merkez Yönetici, Risk Yöneticisi, Baş Denetçi, Bayi Müdürü, Operatör) yetkilendirin.',
    output: 'İzole şirket alanı ve aktif bayi cüzdanları',
  },
  {
    phase: '02 · WHITELIST VE RİSK KURALLARI',
    title: 'İzinli alıcıları ve limit eşiklerini belirleyin',
    text: 'Her bayinin transfer yapabileceği onaylı alıcı (Whitelist) hesaplarını aktif edin; tekil limit, günlük tavan, 10 dk/5 işlem Velocity ve 50.000 ₺ çift onay eşiğini yapılandırın.',
    output: 'Tanımlı Whitelist havuzu ve canlı risk politikası',
  },
  {
    phase: '03 · BAKİYE YÜKLEME VE DAĞITIM',
    title: '3D Secure veya Toplu Dağıtım ile cüzdanları fonlayın',
    text: 'Bayiler kendi cüzdanlarına tekil bakiye yükleyebilir; merkez yöneticiler ise Toplu Dağıtım (Batch Top-Up) ile seçili şubelere Idempotency korumalı atomik bütçe aktarabilir.',
    output: 'Fonlanmış ve harcamaya hazır şube bakiyeleri',
  },
  {
    phase: '04 · TRANSFER VE MAKER–CHECKER ONAYI',
    title: 'Canlı ön kontrol ve çift göz onayıyla transfer edin',
    text: 'Her transfer öncesi bakiye ve risk kuralları senkron doğrulanır. Eşik üstü işlemler bloke edilerek Onay Masasına düşer ve farklı bir yetkili (Checker) tarafından sonuçlandırılır.',
    output: 'Çift kontrollü, %0 çifte çekim garantili aktarım',
  },
  {
    phase: '05 · GÜN SONU MUTABAKAT VE DENETİM',
    title: 'SHA-256 bütünlüğünü ve %0 sapmayı doğrulayın',
    text: 'Tüm hareketler silinemez (Append-Only) deftere yazılır. Hatalı işlemler Ters Kayıt (Reversal) ile dengelenir; tek tıkla SHA-256 zinciri doğrulanır ve CSV rapor alınır.',
    output: '%0 sapmalı gün sonu mutabakatı ve dijital dekont',
  },
] as const

const STEPS_EN = [
  {
    phase: '01 · SETUP & DEALER NETWORK',
    title: 'Define company structure and dealer wallets',
    text: 'Create your isolated company workspace, onboard branches, and assign 6 enterprise roles (Super Admin, HQ Admin, Risk Admin, Chief Auditor, Dealer Manager, Operator).',
    output: 'Isolated company workspace and active dealer wallets',
  },
  {
    phase: '02 · WHITELIST & RISK RULES',
    title: 'Configure approved recipients and limit thresholds',
    text: 'Activate approved Whitelist recipients for each branch; set single-transaction/daily limits, 5-tx per 10-min velocity rules, and the ₺50,000 dual-approval threshold.',
    output: 'Active Whitelist pool and live risk policy',
  },
  {
    phase: '03 · TOP-UP & DISTRIBUTION',
    title: 'Fund wallets via 3D Secure or Batch Top-Up',
    text: 'Dealers can top up their own wallets individually, while HQ admins distribute atomic, idempotency-protected budgets across selected branches in one click.',
    output: 'Funded, ready-to-use branch balances',
  },
  {
    phase: '04 · TRANSFER & MAKER–CHECKER',
    title: 'Transfer with live pre-checks and dual control',
    text: 'Balance and risk rules are verified synchronously before funds move. High-value transfers are reserved and routed to the Approval Desk for a second authorized Checker.',
    output: 'Dual-controlled transfer with zero double-spend',
  },
  {
    phase: '05 · RECONCILIATION & AUDIT',
    title: 'Verify SHA-256 integrity and 0% drift',
    text: 'All movements are written to an append-only ledger. Erroneous entries are balanced via Reversal; verify the SHA-256 chain and export CSV reports in one click.',
    output: '0% drift end-of-day reconciliation and digital receipt',
  },
] as const

export default function ProcessPage() {
  const { lang } = useLanguage()
  const isEn = lang === 'en'
  const steps = isEn ? STEPS_EN : STEPS_TR

  return (
    <>
      <PageHero
        eyebrow={isEn ? 'WORKFLOW' : 'ÇALIŞMA SÜRECİ'}
        title={
          isEn
            ? 'Make financial control a natural part of daily operations.'
            : 'Finansal kontrolü günlük operasyonun doğal bir parçası yapın.'
        }
        desc={
          isEn
            ? 'Instead of end-of-day reconciliation surprises, follow a connected five-step workflow from branch onboarding to whitelisted transfers, dual approvals, and SHA-256 auditing.'
            : 'Gün sonunda ortaya çıkan mutabakat sürprizleri yerine; bayi açılışından izinli transfere, çift onaydan SHA-256 denetimine kadar birbirine bağlı beş adımlı çalışma düzeni.'
        }
        stats={[
          { value: isEn ? '5 Steps' : '5 Adım', label: isEn ? 'End-to-end auditable flow' : 'Uçtan uca izlenebilir akış' },
          { value: isEn ? 'Real-Time' : 'Senkron', label: isEn ? 'Live pre-transfer risk check' : 'Transfer öncesi canlı risk kontrolü' },
          { value: isEn ? '0% Drift' : '%0 Sapma', label: isEn ? 'End-of-day ledger reconciliation' : 'Gün sonu defter mutabakatı' },
        ]}
      />

      <section className="bg-[linear-gradient(180deg,#EDF4FF_0%,#E7F0FD_100%)] py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:items-start lg:gap-14 lg:px-10">
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div>
              <h2 className="font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-slate-950 sm:text-3xl">
                {isEn ? 'Five steps built on each other.' : 'Birbiri üzerine kurulan beş adım.'}
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-slate-600">
                {isEn
                  ? 'Each stage creates a solid audit foundation for the next. Your HQ finance team and all branches operate under the exact same rules.'
                  : 'Her adım bir sonraki aşamaya sağlam bir denetim temeli oluşturur. Merkez finans ekibiniz ve tüm şubeleriniz aynı kurallar çerçevesinde çalışır.'}
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#172430]/15 bg-[#F4F8FF]/75 shadow-[0_12px_32px_-16px_rgba(12,17,24,0.14)] backdrop-blur-md">
              <img
                src="/showcase/transfer.png"
                alt={isEn ? 'PayGuard live pre-check transfer screen' : 'PayGuard canlı ön kontrollü transfer ekranı'}
                className="h-auto w-full object-cover"
              />
              <div className="border-t border-[#172430]/12 bg-[#EBF3FE]/90 p-5">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#1E40AF]">
                  {isEn ? 'LIVE PRE-CHECK & TRACKING' : 'CANLI ÖN KONTROL VE TAKİP'}
                </span>
                <strong className="mt-1 block text-base font-semibold text-slate-950">
                  {isEn ? 'Errors blocked before they happen' : 'Hata oluşmadan önce engellenen akış'}
                </strong>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                  {isEn
                    ? 'Limit breaches, unauthorized recipients, or abnormal velocity are caught and logged before funds leave the wallet.'
                    : 'Limit aşımı, yetkisiz alıcı veya anormal işlem hızı para cüzdandan çıkmadan önce tespit edilir ve kayıt altına alınır.'}
                </p>
              </div>
            </div>

            <Link
              to="/platform"
              className="inline-flex items-center gap-2 border-b-2 border-transparent pb-1 text-sm font-bold text-[#1E40AF] transition hover:border-[#172430]"
            >
              {isEn ? 'Explore the modules powering this workflow' : 'Süreci destekleyen modülleri inceleyin'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </aside>

          <ol className="space-y-5">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4 sm:gap-5">
                <div className="flex flex-col items-center">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0C1118] bg-[#172430] font-mono text-sm font-bold text-white shadow-sm">
                    0{index + 1}
                  </span>
                  {index < steps.length - 1 && (
                    <span className="my-2 w-px flex-1 bg-line-dark" aria-hidden="true" />
                  )}
                </div>

                <article className="flex-1 rounded-2xl border border-[#172430]/14 bg-[#F4F8FF]/75 p-6 shadow-sm backdrop-blur-md transition hover:border-[#172430]/35 hover:bg-[#F4F8FF] hover:shadow-md">
                  <Eyebrow>{step.phase}</Eyebrow>
                  <h3 className="mt-3 font-display text-xl font-medium text-slate-950 sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{step.text}</p>
                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#172430]/15 bg-[#DCEBFE] px-3.5 py-2.5 text-xs text-[#172430]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1E40AF]" />
                    <span>
                      <strong className="font-semibold">{isEn ? 'Stage Output:' : 'Aşama Çıktısı:'}</strong>{' '}
                      {step.output}
                    </span>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
