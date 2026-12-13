import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import PublicTurkeyMap from '../components/PublicTurkeyMap'
import { PageHero, SectionHeading } from '../components/PublicUi'
import { useLanguage } from '../i18n/LanguageContext'

const SCREENS_TR = [
  {
    id: 'map',
    label: 'Türkiye Bayi Haritası',
    route: 'payguard.app / company',
    desc: '50 bağlı şubeyi 25+ farklı şehirde gerçek harita üzerinde izleyin; tek tıkla bakiye ve durum detayına inin.',
    image: '/showcase/map.png',
  },
  {
    id: 'transfer',
    label: 'B2B Transfer Kokpiti',
    route: 'payguard.app / transfers / new',
    desc: 'Yalnızca izinli alıcılara (Whitelist) transfer başlatın; göndermeden önce canlı limit ve onay rotasını görün.',
    image: '/showcase/transfer.png',
  },
  {
    id: 'approvals',
    label: 'Onay Masası',
    route: 'payguard.app / transfers / approvals',
    desc: '50.000 ₺ üzeri bloke edilmiş işlemleri ikinci yetkili (Checker) olarak onaylayın veya gerekçeyle iade edin.',
    image: '/showcase/approvals.png',
  },
  {
    id: 'transactions',
    label: 'Son İşlem Hareketleri',
    route: 'payguard.app / dashboard',
    desc: 'Gönderici ve alıcı şube rotasıyla tüm finansal hareketleri durum filtreleri ve sayfalama ile takip edin.',
    image: '/showcase/transactions.png',
  },
  {
    id: 'reports',
    label: 'Raporlar & Ters Kayıt',
    route: 'payguard.app / reports',
    desc: 'Dijital dekont alın, hatalı işlemi kayıt silmeden Ters Kayıt (Reversal) ile dengeleyin ve CSV indirin.',
    image: '/showcase/reports.png',
  },
] as const

const SCREENS_EN = [
  {
    id: 'map',
    label: 'Turkey Dealer Map',
    route: 'payguard.app / company',
    desc: 'Monitor 50 connected branches across 25+ cities on a live map; inspect balances and branch status in one click.',
    image: '/showcase/map.png',
  },
  {
    id: 'transfer',
    label: 'B2B Transfer Cockpit',
    route: 'payguard.app / transfers / new',
    desc: 'Initiate transfers exclusively to Whitelist recipients; preview live limit checks and approval routing before sending.',
    image: '/showcase/transfer.png',
  },
  {
    id: 'approvals',
    label: 'Approval Desk',
    route: 'payguard.app / transfers / approvals',
    desc: 'Approve reserved transfers above ₺50,000 as an authorized Checker or reject with a reason to release funds instantly.',
    image: '/showcase/approvals.png',
  },
  {
    id: 'transactions',
    label: 'Recent Transactions',
    route: 'payguard.app / dashboard',
    desc: 'Track every financial movement with sender/receiver branch routing, status filters, and clean pagination.',
    image: '/showcase/transactions.png',
  },
  {
    id: 'reports',
    label: 'Reports & Reversals',
    route: 'payguard.app / reports',
    desc: 'Generate digital receipts, balance erroneous entries via Reversal without deleting records, and export CSV reports.',
    image: '/showcase/reports.png',
  },
] as const

const FLOW_STEPS_TR = [
  {
    n: '01',
    title: 'Cüzdanı Seçin',
    text: 'Gönderen ve izinli alıcı şube cüzdanlarını görün; kullanılabilir ve bloke bakiyeyi anlık kontrol edin.',
  },
  {
    n: '02',
    title: 'Ön Kontrolden Geçin',
    text: 'Tutar yazıldığı anda bakiye yeterliliği, tekil limit ve Maker–Checker rotası canlı doğrulanır.',
  },
  {
    n: '03',
    title: 'Çift Onay veya Anlık Aktarım',
    text: 'Eşik altı işlemler anında tamamlanır; eşik üstü tutarlar bloke edilerek Onay Masasına düşer.',
  },
  {
    n: '04',
    title: 'Defter & SHA-256 Mührü',
    text: 'Her hareket değiştirilemez muhasebe defterine yazılır ve gün sonu mutabakatında %0 sapma ile doğrulanır.',
  },
] as const

const FLOW_STEPS_EN = [
  {
    n: '01',
    title: 'Select Wallets',
    text: 'Choose sender and whitelisted recipient branch wallets; check available and reserved balances in real time.',
  },
  {
    n: '02',
    title: 'Pass Live Pre-Check',
    text: 'As you type the amount, balance sufficiency, single-tx limit, and Maker–Checker routing are verified live.',
  },
  {
    n: '03',
    title: 'Dual Approval or Instant Settlement',
    text: 'Below-threshold transfers settle immediately; above-threshold amounts are reserved for the Approval Desk.',
  },
  {
    n: '04',
    title: 'Ledger & SHA-256 Seal',
    text: 'Every movement is written to an append-only ledger and verified at end-of-day reconciliation with 0% drift.',
  },
] as const

export default function ProductPage() {
  const { lang } = useLanguage()
  const isEn = lang === 'en'
  const screens = isEn ? SCREENS_EN : SCREENS_TR
  const flowSteps = isEn ? FLOW_STEPS_EN : FLOW_STEPS_TR
  const [selected, setSelected] = useState(0)
  const current = screens[selected]

  return (
    <>
      <PageHero
        eyebrow={isEn ? 'PRODUCT SHOWCASE' : 'ÜRÜN GÖRÜNÜMÜ'}
        title={
          isEn
            ? 'Clear, transparent interfaces for every balance movement.'
            : 'Her bakiye hareketi için net ve şeffaf arayüzler.'
        }
        desc={
          isEn
            ? 'Switch between live PayGuard screens below to explore the network map, controlled transfers, approval desk, and reconciliation reports.'
            : "Aşağıdaki sekmelerden PayGuard'ın gerçek ürün ekranları arasında geçiş yaparak harita, transfer, onay masası ve raporlama akışlarını yakından inceleyebilirsiniz."
        }
        stats={[
          { value: isEn ? '5 Screens' : '5 Ekran', label: isEn ? 'End-to-end live product showcase' : 'Uçtan uca canlı ürün vitrini' },
          { value: isEn ? 'Live Map' : 'Canlı Harita', label: isEn ? 'Branch visibility across 25+ cities' : '25+ şehirde şube görünürlüğü' },
          { value: isEn ? 'Instant Check' : 'Anlık Kontrol', label: isEn ? 'Pre-transfer risk verification' : 'Gönderim öncesi risk denetimi' },
        ]}
      />

      <section className="border-b border-[#172430]/10 bg-[linear-gradient(180deg,#EDF4FF_0%,#E7F0FD_100%)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-wrap justify-center gap-2">
            {screens.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelected(idx)}
                className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  selected === idx
                    ? 'border border-[#0C1118] bg-[#172430] text-[#EDF4FF] shadow-sm'
                    : 'border border-[#172430]/15 bg-[#EDF4FF]/70 text-[#172430] hover:border-[#172430]/35 hover:bg-[#DCEBFE]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="mt-6 overflow-hidden rounded-3xl border border-[#172430]/15 bg-[#F4F8FF]/80 shadow-[0_20px_60px_-20px_rgba(12,17,24,0.18)] backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0B1117] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 font-mono text-xs text-slate-300">{current.route}</span>
              </div>
              <span className="text-xs font-semibold text-[#7DD3FC]">{current.label}</span>
            </div>

            <div className="bg-slate-50 p-4 sm:p-6">
              {current.id === 'map' ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-3">
                  <PublicTurkeyMap height={540} />
                </div>
              ) : (
                <img
                  src={current.image}
                  alt={current.label}
                  className="h-auto w-full rounded-2xl border border-slate-200 object-cover shadow-sm"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#172430]/12 bg-[#F4F8FF]/95 px-6 py-4">
              <p className="text-sm text-slate-600">{current.desc}</p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#172430]/15 bg-[#DCEBFE] px-3 py-1 text-xs font-semibold text-[#1E40AF]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isEn ? 'Live System View' : 'Canlı Sistem Görünümü'}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        className="bg-[#EDF4FF] bg-cover bg-center py-16 lg:py-20"
        style={{ backgroundImage: "url('/backgrounds/public-backdrop.svg')" }}
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow={isEn ? 'TRANSACTION LIFECYCLE' : 'İŞLEM YAŞAM DÖNGÜSÜ'}
            title={
              isEn
                ? 'The four-step secure journey of a B2B transfer.'
                : 'Bir B2B transferin dört adımlı güvenli yolculuğu.'
            }
            desc={
              isEn
                ? 'Every payment request passes through the same deterministic control chain, from wallet selection to the cryptographic ledger seal.'
                : 'Her ödeme talebi; cüzdan seçiminden kriptografik defter mührüne kadar aynı deterministik kontrol zincirinden geçer.'
            }
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {flowSteps.map((step) => (
              <article
                key={step.n}
                className="rounded-2xl border border-[#172430]/14 bg-[#F4F8FF]/75 p-6 shadow-sm backdrop-blur-md"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#172430]/15 bg-[#DCEBFE] font-mono text-xs font-bold text-[#1E40AF]">
                  {step.n}
                </span>
                <h3 className="mt-4 text-base font-semibold text-ink-950">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
