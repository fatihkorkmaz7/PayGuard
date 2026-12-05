import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import PublicTurkeyMap from '../components/PublicTurkeyMap'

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
  { n: '01', title: 'Cüzdanı Seçin', text: 'Gönderen ve izinli alıcı şube cüzdanlarını görün; kullanılabilir ve bloke bakiyeyi anlık kontrol edin.' },
  { n: '02', title: 'Ön Kontrolden Geçin', text: 'Tutar yazıldığı anda bakiye yeterliliği, tekil limit ve Maker–Checker rotası canlı doğrulanır.' },
  { n: '03', title: 'Çift Onay veya Anlık Aktarım', text: 'Eşik altı işlemler anında tamamlanır; eşik üstü tutarlar bloke edilerek Onay Masasına düşer.' },
  { n: '04', title: 'Defter & SHA-256 Mührü', text: 'Her hareket değiştirilemez muhasebe defterine yazılır ve gün sonu mutabakatında %0 sapma ile doğrulanır.' },
]

export default function ProductPage() {
  const [selected, setSelected] = useState(0)
  const current = SCREENS[selected]

  return (
    <>
      <section className="border-b border-line bg-[radial-gradient(ellipse_at_75%_0%,rgba(22,63,53,.10),transparent_40%),linear-gradient(180deg,#fffdf9,#faf8f5)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="w-full">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-[.14em] text-brand-800">
              Ürün Görünümü · Canlı Ekran Galerisi
            </span>
            <h1 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-ink-950 sm:text-4xl lg:text-[2.85rem]">
              Her bakiye hareketi için <span className="text-brand-700">net ve şeffaf</span> arayüzler.
            </h1>
            <p className="mt-4 w-full text-base leading-7 text-slate-600 sm:text-lg">
              Aşağıdaki sekmelerden PayGuard'ın gerçek ürün ekranları arasında geçiş yaparak tüm finansal akışı yakından inceleyebilirsiniz.
            </p>
          </div>

          {/* Interactive Screen Switcher */}
          <div className="mt-8 flex flex-wrap gap-2">
            {SCREENS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelected(idx)}
                className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  selected === idx
                    ? 'bg-ink-950 text-white shadow-sm'
                    : 'border border-line bg-white text-slate-600 hover:bg-paper-alt hover:text-ink-950'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Browser-Framed Screenshot Preview */}
          <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white shadow-elevated">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ink-950 px-5 py-3 text-white">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 font-mono text-xs text-slate-300">{current.route}</span>
              </div>
              <span className="text-xs font-semibold text-copper-400">{current.label}</span>
            </div>
            <div className="bg-paper/60 p-4">
              {current.id === 'map' ? (
                <PublicTurkeyMap height={480} />
              ) : (
                <img
                  key={current.image}
                  src={current.image}
                  alt={current.label}
                  className="w-full rounded-xl border border-line/80 shadow-sm animate-fade-in"
                />
              )}
            </div>
            <div className="flex items-center gap-2 border-t border-line bg-white px-6 py-4 text-sm text-slate-600">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-700" />
              <span>{current.desc}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Transaction Journey */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FLOW_STEPS.map((st) => (
            <div key={st.n} className="rounded-2xl border border-line bg-white p-6 shadow-card">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-700 font-mono text-xs font-bold text-white">
                {st.n}
              </span>
              <h3 className="mt-4 text-base font-bold text-ink-950">{st.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{st.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
