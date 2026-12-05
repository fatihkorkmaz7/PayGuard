import {
  ArrowUpDown,
  Building2,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClipboardCheck,
  Fingerprint,
  Gauge,
  ShieldCheck,
  Wallet,
} from 'lucide-react'

const modules = [
  {
    icon: Wallet,
    label: '01 · Bakiye Yönetimi',
    title: 'Bayi Cüzdanları & Harita',
    text: 'Her bayi için ayrı bakiye ve bloke tutar görünümü. Merkez ekip 50+ şubeyi Türkiye haritası üzerinde tek ekrandan izler.',
  },
  {
    icon: ArrowUpDown,
    label: '02 · Para Hareketi',
    title: 'Kontrollü B2B Transfer',
    text: 'Kaynak ve izinli alıcı cüzdanı seçin, tutarı girin ve canlı ön kontrol ile işlemi güvenle başlatın.',
  },
  {
    icon: ClipboardCheck,
    label: '03 · İkinci Göz',
    title: 'Maker–Checker Onayı',
    text: '50.000 ₺ eşiğini aşan işlemler otomatik bloke edilir. İşlemi başlatan kullanıcı kendi talebini onaylayamaz.',
  },
  {
    icon: Gauge,
    label: '04 · Kural Yönetimi',
    title: 'Risk ve Hız Limitleri',
    text: 'Tek işlem limiti, günlük tavan, 10 dk/5 işlem sıklığı ve otomatik dondurma eşiklerini droplist ile canlı yönetin.',
  },
  {
    icon: ChartNoAxesCombined,
    label: '05 · Operasyon Görünümü',
    title: 'Rapor & %0 Sapma Mutabakat',
    text: 'Transfer akışlarını grafiklerle izleyin, CSV dışa aktarın ve tek tıkla tüm şubelerde gün sonu mutabakatı yapın.',
  },
  {
    icon: Fingerprint,
    label: '06 · Denetim İzi',
    title: 'SHA-256 Değiştirilemez İz',
    text: 'Tüm finansal hareketler append-only deftere yazılır ve kriptografik SHA-256 hash zinciriyle doğrulanır.',
  },
]

export default function PlatformPage() {
  return (
    <>
      <section className="border-b border-line bg-[radial-gradient(ellipse_at_85%_0%,rgba(22,63,53,.10),transparent_40%),linear-gradient(180deg,#fffdf9,#faf8f5)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="w-full">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-[.14em] text-brand-800">
              Platform · Tek Finans Çalışma Alanı
            </span>
            <h1 className="mt-4 w-full font-display text-3xl font-semibold leading-tight tracking-tight text-ink-950 sm:text-4xl lg:text-[2.35rem] xl:text-[2.6rem]">
              Bayi finans akışlarının tamamı, <span className="text-brand-700">ortak bir kontrol düzleminde</span>.
            </h1>
            <p className="mt-4 w-full text-base leading-7 text-slate-600 sm:text-lg">
              PayGuard merkez ekiplerine bakiye görünürlüğü, harita takibi ve risk yönetimi; bayi ekiplerine ise kendi yetki sınırları içinde hızlı ve güvenli ödeme deneyimi sunar.
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Building2 className="h-5 w-5" />
              </span>
              <p className="mt-3.5 text-base font-bold text-ink-950">Merkez ve Bayi İzolasyonu</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">5 farklı kurumsal rol, JWT tabanlı tam şirket ve şube ayrımı.</p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-copper-500/10 text-copper-600">
                <CircleDollarSign className="h-5 w-5" />
              </span>
              <p className="mt-3.5 text-base font-bold text-ink-950">Atomik Bakiye Motoru</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">Sıralı satır kilidi (FOR UPDATE) ve Idempotency ile %0 çifte çekim.</p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <p className="mt-3.5 text-base font-bold text-ink-950">Tasarımdan İtibaren Güvenlik</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">Whitelist, Maker–Checker, Velocity ve SHA-256 denetim zinciri.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Live Visual Preview Strip (Full-Width High-Clarity Showcase) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-8">
          <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-elevated">
            <div className="flex items-center justify-between border-b border-line bg-ink-950 px-5 py-3 text-white">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 font-mono text-xs text-slate-300">payguard.app / dealers</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-copper-400">
                Canlı Bayi & Cüzdan Yönetimi
              </span>
            </div>
            <div className="bg-paper/60 p-4">
              <img
                src="/showcase/dealers.png"
                alt="Bayi Listesi"
                className="w-full rounded-xl border border-line/80 shadow-sm contrast-[1.03] saturate-[1.04]"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-elevated">
            <div className="flex items-center justify-between border-b border-line bg-ink-950 px-5 py-3 text-white">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 font-mono text-xs text-slate-300">payguard.app / risk-rules</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Parametrik Risk & Fraud Kuralları
              </span>
            </div>
            <div className="bg-paper/60 p-4">
              <img
                src="/showcase/risk-rules.png"
                alt="Risk Kuralları"
                className="w-full rounded-xl border border-line/80 shadow-sm contrast-[1.03] saturate-[1.04]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6 Core Modules */}
      <section className="border-t border-line bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[.15em] text-copper-600">Birbiriyle Çalışan Modüller</span>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
              Operasyonun 6 temel taşı
            </h2>
          </div>
          <div className="grid auto-rows-fr gap-5 md:grid-cols-2 lg:grid-cols-3">
            {modules.map(({ icon: Icon, label, title, text }) => (
              <article
                key={title}
                className="flex h-full flex-col rounded-2xl border border-line bg-paper/45 p-6 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-card"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-800 ring-1 ring-brand-200/70">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-5 text-[11px] font-bold uppercase tracking-[.12em] text-copper-600">{label}</p>
                <h3 className="mt-1.5 text-base font-bold leading-6 text-ink-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
