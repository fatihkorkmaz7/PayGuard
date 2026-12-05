import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  MapPin,
} from 'lucide-react'

const STORY_STEPS = [
  {
    id: 'dealers',
    step: '01',
    kicker: 'Çok Kiracılı Bayi Ağı',
    title: '50+ şube ve cüzdanı tek merkezden izleyin',
    desc: 'Her ana marka kendi izole çalışma alanında çalışır. Bayilerin kullanılabilir ve bloke bakiyeleri, aktif/dondurulmuş durumları ve şehir dağılımı anlık yönetilir.',
    bullets: ['JWT tabanlı company_id veri izolasyonu', '25+ şehirde gerçek zamanlı bayi ağı yönetimi', 'Tek tıkla şube dondurma ve yeni şube açma'],
    image: '/showcase/dealers.png',
    route: 'payguard.app / dealers',
  },
  {
    id: 'transfer',
    step: '02',
    kicker: 'Whitelist & Canlı Ön Kontrol',
    title: 'Serbest IBAN riskini kaldırın, göndermeden önce riski görün',
    desc: 'Bayiler yalnızca merkezin önceden onayladığı İzinli Alıcı (Whitelist) hesaplarına transfer başlatabilir. Canlı Ön Kontrol paneli bakiye, limit ve onay rotasını anında gösterir.',
    bullets: ['Zorunlu Whitelist alıcı havuzu', 'Göndermeden önce canlı limit ve bakiye denetimi', 'Otomatik X-Idempotency-Key & sıralı FOR UPDATE kilidi'],
    image: '/showcase/transfer.png',
    route: 'payguard.app / transfers / new',
  },
  {
    id: 'approvals',
    step: '03',
    kicker: 'Maker–Checker Onay Masası',
    title: 'Yüksek tutarlı transferleri çift kontrollü onaya bağlayın',
    desc: 'Eşik üstü tutarlar otomatik bloke edilerek ikinci yetkilinin onayına düşer. Görevler Ayrılığı ilkesi gereği işlemi başlatan kişi kendi talebini onaylayamaz.',
    bullets: ['50.000 ₺ üzeri otomatik Maker–Checker blokesi', 'Onay bekleyen ve sonuçlanan kararların ayrı takibi', 'Gerekçeli reddetme ve anında bloke iadesi'],
    image: '/showcase/approvals.png',
    route: 'payguard.app / transfers / approvals',
  },
  {
    id: 'risk-rules',
    step: '04',
    kicker: 'Canlı Risk & Fraud Motoru',
    title: 'Anormal işlem hızını ve limit aşımlarını para çıkmadan durdurun',
    desc: 'Kural tabanlı risk motoru her transferden önce senkron çalışır. Tekil/günlük tavanlar, son 10 dakikadaki işlem sıklığı ve otomatik dondurma eşikleri droplist ile anında güncellenir.',
    bullets: ['Son 10 dakikada 5 işlem (Velocity) koruması', 'Ardışık 3 ihlalde otomatik cüzdan dondurma (Auto-Freeze)', '0 saniye kesintiyle canlı kural güncelleme'],
    image: '/showcase/risk-rules.png',
    route: 'payguard.app / risk-rules',
  },
  {
    id: 'reports',
    step: '05',
    kicker: 'Silinemez Defter & Mutabakat',
    title: 'SHA-256 denetim zinciri, Ters Kayıt ve %0 sapmalı mutabakat',
    desc: 'Geçmiş hareketler asla silinmez; hatalı işlemler Ters Kayıt (Reversal) ile dengelenir. Tek tıkla dijital dekont, CSV dışa aktarma ve %0 sapmalı gün sonu mutabakatı alınır.',
    bullets: ['Append-only muhasebe defteri ve Ters Kayıt (Reversal)', 'Tek tıkla SHA-256 zincir bütünlük doğrulaması', '50 şubede kuruşu kuruşuna %0 sapma mutabakatı'],
    image: '/showcase/reports.png',
    route: 'payguard.app / reports',
  },
] as const

const PACKAGES = [
  {
    name: 'Çekirdek Cüzdan Paketi',
    tag: 'Operasyon',
    desc: 'Çok şubeli perakende ve bayilik ağları için temel cüzdan, harita ve yükleme altyapısı.',
    featured: false,
    items: [
      '50+ bayi cüzdanı ve canlı bakiye takibi',
      'İzinli Alıcı (Whitelist) transfer koruması',
      '3D Secure Sanal POS & Toplu Dağıtım',
      'Türkiye bayi ağı haritası ve şehir analizi',
    ],
  },
  {
    name: 'Risk & Onay Paketi',
    tag: 'En Çok Tercih Edilen',
    desc: 'Yüksek hacimli B2B ödeme akışları için tam otomatik dolandırıcılık ve onay kalkanı.',
    featured: true,
    items: [
      'Maker–Checker çift kontrollü onay masası',
      '10 dk / 5 işlem Velocity sıklık motoru',
      'Ardışık ihlalde otomatik cüzdan dondurma',
      'Sıralı satır kilidi (FOR UPDATE) & Idempotency',
    ],
  },
  {
    name: 'Denetim & Mutabakat Paketi',
    tag: 'Uyumluluk',
    desc: 'İç denetim, muhasebe ve finans yönetimi için değiştirilemez kayıt ve raporlama.',
    featured: false,
    items: [
      'Append-Only SHA-256 hash zinciri doğrulama',
      'Tek tıkla %0 sapmalı gün sonu mutabakatı',
      'Kayıt silmeden Ters Kayıt (Reversal) akışı',
      'Dijital dekont ve Türkçe uyumlu CSV dışa aktarma',
    ],
  },
] as const

export default function LandingPage() {
  const [activeStep, setActiveStep] = useState(0)
  const stepRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.stepIndex)
            if (!Number.isNaN(idx)) setActiveStep(idx)
          }
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: 0.1 }
    )
    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <>
      {/* ══════════ HERO + LARGE TURKEY MAP SHOWCASE ══════════ */}
      <section className="relative overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_50%_0%,rgba(22,63,53,.10),transparent_48%),linear-gradient(180deg,#fffdf9_0%,#faf8f5_100%)]">
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-20">
          <div className="mx-auto max-w-5xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[.14em] text-brand-800 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-brand-600" />
              Çok Kiracılı B2B Finans & Bayi Cüzdan Platformu
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink-950 sm:text-5xl lg:text-[3.6rem]">
              Türkiye genelindeki tüm bayi ağınızı <span className="text-brand-700">tek merkezden</span> yönetin.
            </h1>
            <p className="mx-auto mt-5 w-full text-base leading-7 text-slate-600 sm:text-lg">
              PayGuard; 50+ şubeli şirketlerdeki cüzdan bakiyelerini, izinli transferleri, çift onay süreçlerini ve gerçek zamanlı risk kurallarını tek bir güvenli platformda birleştirir.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/login" className="btn-primary !rounded-xl !px-7 !py-3.5 text-sm sm:text-base">
                Giriş Ekranına Git <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/platform" className="btn-secondary !rounded-xl !px-6 !py-3.5 text-sm sm:text-base">
                Platformu Tanıyın <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Büyük Tam Genişlikli Türkiye Haritası Vitrini */}
          <div className="relative mx-auto mt-12 max-w-6xl">
            <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-brand-700/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-line bg-white shadow-[0_32px_90px_-36px_rgba(12,17,24,0.32)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/80 px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 font-mono text-xs text-slate-500">payguard.app / company · Türkiye Bayi Ağı Haritası</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1 text-brand-700">
                    <MapPin className="h-3.5 w-3.5 text-copper-500" /> 50 Şube · 25+ Şehir
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700">%0 Mutabakat Sapması</span>
                </div>
              </div>
              <img
                src="/showcase/map.png"
                alt="PayGuard Türkiye Bayi Ağı Canlı Haritası"
                className="w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ STICKY SCROLL STORYTELLING (Gerçek Ürün Ekran Görüntüleriyle) ══════════ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-copper-600">
            Uçtan Uca Kalite Mimarisi
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
            Sayfada ilerledikçe PayGuard'ın gerçek ekranlarını inceleyin
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Sol: 5 Scroll Adımı */}
          <div className="space-y-5 lg:col-span-5">
            {STORY_STEPS.map((item, idx) => {
              const isActive = activeStep === idx
              return (
                <div
                  key={item.id}
                  ref={(el) => { stepRefs.current[idx] = el }}
                  data-step-index={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all duration-300 ${
                    isActive
                      ? 'border-brand-700 bg-white shadow-card-hover ring-1 ring-brand-700/15'
                      : 'border-line bg-white/60 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors ${
                        isActive ? 'bg-brand-700 text-white' : 'bg-paper text-slate-500 border border-line'
                      }`}
                    >
                      {item.step}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-copper-600">
                      {item.kicker}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-xl font-semibold text-ink-950">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                  <ul className="mt-3.5 space-y-1.5 text-xs font-medium text-ink-800">
                    {item.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-700" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>

          {/* Sağ: Sticky Gerçek Ürün Ekran Görüntüsü Penceresi */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-elevated">
              <div className="flex items-center justify-between border-b border-line bg-ink-950 px-5 py-3 text-white">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="font-mono text-[11px] text-slate-300">
                  {STORY_STEPS[activeStep].route}
                </span>
                <span className="text-[11px] font-semibold text-copper-400">
                  {activeStep + 1} / {STORY_STEPS.length}
                </span>
              </div>

              <div className="bg-paper/60 p-3">
                <img
                  key={STORY_STEPS[activeStep].image}
                  src={STORY_STEPS[activeStep].image}
                  alt={STORY_STEPS[activeStep].title}
                  className="w-full rounded-xl border border-line/80 shadow-sm animate-fade-in"
                />
              </div>

              <div className="flex items-center justify-between border-t border-line bg-white px-5 py-3.5">
                <span className="text-xs font-semibold text-ink-900">
                  {STORY_STEPS[activeStep].kicker}
                </span>
                <div className="flex gap-1.5">
                  {STORY_STEPS.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveStep(i)}
                      aria-label={`Adım ${i + 1}`}
                      className={`h-2 rounded-full transition-all ${activeStep === i ? 'w-6 bg-brand-700' : 'w-2 bg-line-dark'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ PAKETLİ ÇÖZÜM KATMANLARI ══════════ */}
      <section className="border-t border-line bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-copper-600">Modüler Yapı</span>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink-950 sm:text-4xl">
              Kurumsal ihtiyacınıza göre bütünleşik 3 paket
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.name}
                className={`flex flex-col justify-between rounded-2xl border p-7 transition-all duration-200 hover:-translate-y-1 ${
                  pkg.featured
                    ? 'border-ink-950 bg-ink-950 text-white shadow-elevated'
                    : 'border-line bg-paper/50 text-ink-950 shadow-card'
                }`}
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                      pkg.featured ? 'bg-copper-500/20 text-copper-400' : 'bg-brand-50 text-brand-700'
                    }`}
                  >
                    {pkg.tag}
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-semibold">{pkg.name}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${pkg.featured ? 'text-slate-300' : 'text-slate-600'}`}>
                    {pkg.desc}
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {pkg.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${pkg.featured ? 'text-emerald-400' : 'text-brand-700'}`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/login"
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                    pkg.featured
                      ? 'bg-brand-600 text-white hover:bg-brand-500'
                      : 'border border-line bg-white text-ink-950 hover:bg-paper-alt'
                  }`}
                >
                  Sisteme Giriş Yap <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
