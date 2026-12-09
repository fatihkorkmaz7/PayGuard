import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import PublicTurkeyMap from '../components/PublicTurkeyMap'
import { PageHero, SectionHeading } from '../components/PublicUi'

const SCREENS = [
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

const FLOW_STEPS = [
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

export default function ProductPage() {
  const [selected, setSelected] = useState(0)
  const current = SCREENS[selected]

  return (
    <>
      <PageHero
        eyebrow="ÜRÜN GÖRÜNÜMÜ"
        title="Her bakiye hareketi için net ve şeffaf arayüzler."
        desc="Aşağıdaki sekmelerden PayGuard'ın gerçek ürün ekranları arasında geçiş yaparak harita, transfer, onay masası ve raporlama akışlarını yakından inceleyebilirsiniz."
        stats={[
          { value: '5 Ekran', label: 'Uçtan uca canlı ürün vitrini' },
          { value: 'Canlı Harita', label: '25+ şehirde şube görünürlüğü' },
          { value: 'Anlık Kontrol', label: 'Gönderim öncesi risk denetimi' },
        ]}
      />

      <section className="border-b border-[#172430]/10 bg-[linear-gradient(180deg,#EDF4FF_0%,#E7F0FD_100%)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-wrap justify-center gap-2">
            {SCREENS.map((s, idx) => (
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
                Canlı Sistem Görünümü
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
            eyebrow="İŞLEM YAŞAM DÖNGÜSÜ"
            title="Bir B2B transferin dört adımlı güvenli yolculuğu."
            desc="Her ödeme talebi; cüzdan seçiminden kriptografik defter mührüne kadar aynı deterministik kontrol zincirinden geçer."
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FLOW_STEPS.map((step) => (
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
