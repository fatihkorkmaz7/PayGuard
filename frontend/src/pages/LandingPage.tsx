import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FileCheck,
  Landmark,
  Layers,
  Lock,
  RefreshCw,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const features = [
  {
    icon: Wallet,
    tag: 'Finansal İzolasyon',
    title: 'Çok Kiracılı Bayi Cüzdanı',
    text: 'Her bayi için bağımsız bakiye, bloke tutar ve izinli transfer listesi (whitelist). X-Idempotency-Key ile mükerrer çekim riski sıfır.',
    stats: '50+ Aktif Bayi',
  },
  {
    icon: Scale,
    tag: 'Çift Kontrollü Güvenlik',
    title: 'Maker-Checker Onay Masası',
    text: '50.000 ₺ üzeri yüksek hacimli işlemler anında bloke edilip ikinci göz onayına düşer. Başlatan kişi asla tek başına onaylayamaz.',
    stats: '₺50.000+ Eşik',
  },
  {
    icon: ShieldAlert,
    tag: 'Otonom Savunma',
    title: 'Kural Tabanlı Risk Motoru',
    text: '10 dakikada 5 işlem hız limiti (velocity), tekil işlem tavanı ve 3 ihlalde otomatik cüzdan dondurma (auto-freeze) mekanizması.',
    stats: '<10ms Karar',
  },
  {
    icon: RefreshCw,
    tag: 'Sıfır Sapma',
    title: 'Gün Sonu Defter Mutabakatı',
    text: 'Cüzdan bakiyesi ile append-only ledger kayıtları matematiksel olarak karşılaştırılır. 0,01 ₺ bile sapmada anında alarm üretilir.',
    stats: '%100 Tutarlılık',
  },
  {
    icon: Lock,
    tag: 'Kriptografik Bütünlük',
    title: 'Değiştirilemez Denetim İzi',
    text: 'Her işlem SHA-256 hash zinciriyle mühürlenir. Geriye dönük silme veya güncelleme veritabanı triggerları ile imkansız kılınır.',
    stats: 'SHA-256 Mühür',
  },
  {
    icon: CreditCard,
    tag: 'Sanal POS Entegrasyonu',
    title: 'Güvenli Bakiye Yükleme',
    text: '3D Secure standartlarında kurumsal kredi kartı ve sanal POS ile bayilere hızlı, güvenli ve idempotent bakiye ikmali.',
    stats: '3D Secure Uyumlu',
  },
]

const faqs = [
  {
    q: 'PayGuard çok kiracılı (multi-tenant) veri izolasyonunu nasıl sağlıyor?',
    a: 'Sistemdeki her sorgu ve işlem oturum açan kullanıcının JWT jetonundaki company_id bağlamı ile sınırlandırılır. Veritabanı seviyesinde tenant filtreleri ve ForeignKey kısıtları sayesinde bir firmanın verisi diğer firma tarafından asla görüntülenemez.',
  },
  {
    q: 'Maker-Checker prensibi ve eşzamanlılık (concurrency) nasıl korunur?',
    a: '50.000 ₺ üzeri transferlerde tutar gönderenin bakiyesinden düşülüp "reserved_balance" alanına alınır. İşlem onaylanana kadar para sistemde güvende kalır. SELECT ... FOR UPDATE satır seviyesi kilitleme ile eşzamanlı çekimlerde race condition ve bakiye eksiye düşmesi önlenir.',
  },
  {
    q: 'Risk motoru şüpheli işlemleri nasıl tespit eder ve dondurur?',
    a: 'Kural motoru Strategy tasarım deseniyle çalışır. 10 dakika içinde 5 başarılı işlemi aşan gönderimlerde sistem anında 429 Too Many Transfers döner. 30 dakikada 3 kez ihlal yapan bayi otomatik olarak FROZEN durumuna alınır.',
  },
  {
    q: 'Gün sonu mutabakatı (Reconciliation) ne zaman ve nasıl çalışır?',
    a: 'Tek tıkla veya otomatik cron ile çalışan mutabakat servisi, her cüzdanın mevcut bakiye + bloke toplamını append-only ledger tablosundaki CREDIT - DEBIT toplamıyla kuruşu kuruşuna karşılaştırır. Sıfır sapma garanti edilir.',
  },
]

export default function LandingPage() {
  const { user } = useAuth()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="min-h-screen bg-paper text-ink-800">
      {/* ══════════ TOP NOTIFICATION BAR ══════════ */}
      <div className="bg-ink-950 px-4 py-2 text-center text-xs font-medium text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <strong className="text-white">PayGuard v1.0 Canlı:</strong> Çok kiracılı B2B cüzdan motoru ve Maker-Checker masası aktif.
        </span>
      </div>

      {/* ══════════ HEADER ══════════ */}
      <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-900 text-white shadow-md">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <span className="font-display text-2xl font-bold tracking-tight text-ink-950">PayGuard</span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-copper-600">Enterprise B2B</span>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-ink-700 md:flex">
            <a href="#yetenekler" className="transition hover:text-brand-700">Yetenekler</a>
            <a href="#canli-defter" className="transition hover:text-brand-700">Canlı Defter</a>
            <a href="#guvenlik" className="transition hover:text-brand-700">Güvenlik Mimarisi</a>
            <a href="#sss" className="transition hover:text-brand-700">Sıkça Sorulanlar</a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" className="btn-primary">
                Yönetim Paneline Git <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost hidden sm:inline-flex">
                  Giriş Yap
                </Link>
                <Link to="/login" className="btn-primary">
                  Sisteme Gir <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ══════════ HERO SECTION ══════════ */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(47,107,88,0.12),transparent_70%)]" />
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Left Content */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-copper-500/25 bg-copper-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-copper-700">
                <Sparkles className="h-3.5 w-3.5 text-copper-600" />
                Kurumsal Finans & Bayi Ödeme Platformu
              </div>

              <h1 className="font-display text-4xl leading-[1.1] text-ink-950 sm:text-5xl lg:text-6xl">
                Merkez, bayi bakiyesini <span className="text-brand-700 italic">tek defterde</span> kusursuz yönetir.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                PayGuard; çok kiracılı veri izolasyonu, atomik B2B transferler, çift kontrollü Maker-Checker onay masası,
                kural tabanlı otonom risk motoru ve matematiksel gün sonu mutabakatını tek çatı altında birleştirir.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/login" className="btn-primary text-base px-6 py-3.5">
                  Çalışma Alanına Bağlan <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="#yetenekler" className="btn-secondary text-base px-6 py-3.5">
                  Yetenekleri Keşfet
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 border-t border-line/80 flex flex-wrap gap-6 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-600" /> PostgreSQL Asenkron Defter
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-600" /> X-Idempotency Korumalı
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-600" /> ISO/IEC 25010 Uyumlu
                </span>
              </div>
            </div>

            {/* Right Live Card Widget */}
            <div id="canli-defter" className="relative">
              <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-tr from-brand-600/20 via-copper-500/20 to-brand-700/20 blur-xl opacity-70" />
              <div className="relative rounded-2xl border border-line bg-white p-7 shadow-elevated">
                {/* Header of widget */}
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-950 text-white font-bold text-xs">
                      MG
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink-950">MegaGross Perakende A.Ş.</p>
                      <p className="text-[11px] text-slate-400">Ana Şirket · Çok Kiracılı Düğüm</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    Canlı Defter
                  </span>
                </div>

                {/* Big Balance */}
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Konsolide Ağ Bakiyesi</p>
                  <p className="mt-1 font-display text-4xl tabular-nums text-ink-950 lg:text-5xl">
                    ₺ 14.280.500<span className="text-2xl text-slate-400">,00</span>
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    50 aktif bayi cüzdanında kullanılabilir net sermaye
                  </p>
                </div>

                {/* Micro Stats */}
                <div className="mt-6 grid grid-cols-3 gap-3 border-y border-line py-4 text-center">
                  <div className="border-r border-line pr-2">
                    <span className="block text-xs text-slate-400">Bloke Tutar</span>
                    <strong className="block mt-0.5 text-sm font-semibold text-amber-700 tabular-nums">₺ 186.400,00</strong>
                  </div>
                  <div className="border-r border-line px-2">
                    <span className="block text-xs text-slate-400">Bekleyen Onay</span>
                    <strong className="block mt-0.5 text-sm font-semibold text-rose-600">3 Transfer</strong>
                  </div>
                  <div className="pl-2">
                    <span className="block text-xs text-slate-400">Mutabakat</span>
                    <strong className="block mt-0.5 text-sm font-semibold text-emerald-700">%0 Sapma ✓</strong>
                  </div>
                </div>

                {/* Recent mini-stream */}
                <div className="mt-5 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Son Defter Hareketleri</p>
                  {[
                    { code: 'BAYI-001 Kadıköy', type: 'B2B_TRANSFER', amount: '+₺125.000', status: 'Onaylandı', time: '2 dk önce', ok: true },
                    { code: 'BAYI-014 Beşiktaş', type: 'TOPUP', amount: '+₺50.000', status: 'Başarılı', time: '14 dk önce', ok: true },
                    { code: 'BAYI-022 Alsancak', type: 'B2B_TRANSFER', amount: '₺75.000', status: 'Onay Bekliyor', time: '21 dk önce', ok: false },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-xl bg-slate-50/80 px-3.5 py-2 text-xs">
                      <div>
                        <span className="font-medium text-ink-900">{item.code}</span>
                        <span className="ml-2 font-mono text-[10px] text-slate-400">{item.type}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-semibold text-ink-950 tabular-nums">{item.amount}</span>
                        <span className={`ml-2 inline-block text-[10px] font-semibold ${item.ok ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ STATS BANNER ══════════ */}
      <section className="border-y border-line bg-ink-950 py-12 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 lg:grid-cols-4">
          <div>
            <p className="font-display text-4xl lg:text-5xl font-bold text-copper-400 tabular-nums">50+</p>
            <p className="mt-1 text-sm font-medium text-slate-300">Aktif Bayi Cüzdanı</p>
            <p className="mt-0.5 text-xs text-white/40">Tam izole bağımsız bakiyeler</p>
          </div>
          <div>
            <p className="font-display text-4xl lg:text-5xl font-bold text-emerald-400 tabular-nums">₺ 14M+</p>
            <p className="mt-1 text-sm font-medium text-slate-300">Yönetilen Konsolide Sermaye</p>
            <p className="mt-0.5 text-xs text-white/40">Kuruş sapmasız çift kayıt</p>
          </div>
          <div>
            <p className="font-display text-4xl lg:text-5xl font-bold text-sky-400 tabular-nums">0 ms</p>
            <p className="mt-1 text-sm font-medium text-slate-300">Yarış Koşulu (Race Condition)</p>
            <p className="mt-0.5 text-xs text-white/40">SELECT FOR UPDATE kilitli</p>
          </div>
          <div>
            <p className="font-display text-4xl lg:text-5xl font-bold text-white tabular-nums">%100</p>
            <p className="mt-1 text-sm font-medium text-slate-300">Denetim İzi Şeffaflığı</p>
            <p className="mt-0.5 text-xs text-white/40">SHA-256 kriptografik zincir</p>
          </div>
        </div>
      </section>

      {/* ══════════ CORE FEATURES SECTION ══════════ */}
      <section id="yetenekler" className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-copper-600">Teknik Yetenekler</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink-950 sm:text-4xl">
              Finansal seviyede katı kurallar, hatasız operasyonel akış.
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Yazılım Kalite Standartları gereğince ISO/IEC 25010 ve Security-by-Design prensipleriyle inşa edilmiştir.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => {
              const Icon = f.icon
              return (
                <div key={i} className="panel-hover p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 shadow-sm">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {f.stats}
                      </span>
                    </div>
                    <span className="mt-5 block text-xs font-semibold uppercase tracking-wider text-copper-600">
                      {f.tag}
                    </span>
                    <h3 className="mt-1 text-lg font-bold text-ink-950">{f.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{f.text}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════ SECURITY ARCHITECTURE SECTION ══════════ */}
      <section id="guvenlik" className="border-t border-line bg-paper-alt py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-copper-600">Sistem Mimarisi</span>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink-950 sm:text-4xl">
                Yüksek Güvenlik ve Eşzamanlılık Koruması
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Finansal işlemlerde en büyük risk, aynı anda gelen isteklerin bakiyeyi eksiye düşürmesi veya mükerrer çekim yapmasıdır.
                PayGuard bu riskleri çok katmanlı savunma ile çözer:
              </p>

              <div className="mt-6 space-y-4">
                {[
                  {
                    title: 'Satır Seviyesi Kilitleme (SELECT FOR UPDATE)',
                    desc: 'Bakiye aktarımı esnasında gönderici ve alıcı cüzdanlar ID sırasına göre kilitlenir. Deadlock ve yarış koşulu (race condition) matematiksel olarak imkansızdır.',
                  },
                  {
                    title: 'X-Idempotency-Key Anahtarı',
                    desc: 'Ağ kopmalarında aynı isteğin tekrar basılması durumunda ikinci kez bakiye düşülmez; ilk işlemin sonucu aynen güvenle döndürülür.',
                  },
                  {
                    title: 'Değiştirilemez Append-Only Defter',
                    desc: 'Veritabanı triggerları ile UPDATE ve DELETE sorguları fiziksel olarak engellenmiştir. Para sadece çift taraflı kayıtla (CREDIT/DEBIT) hareket eder.',
                  },
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-700 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-ink-950">{item.title}</h4>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-7 shadow-card">
              <h3 className="text-base font-bold text-ink-950 mb-4 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-brand-700" />
                Kalite Kapıları & Test Güvencesi
              </h3>
              <div className="space-y-3 text-xs">
                {[
                  { label: 'TST-01: Multi-Tenant İzolasyon Testi', status: 'GEÇTİ (403 Forbidden)', tag: 'Güvenlik' },
                  { label: 'TST-02: Idempotency 20 Paralel İstek Testi', status: 'GEÇTİ (Tek Kayıt)', tag: 'Bütünlük' },
                  { label: 'TST-03: Race Condition Eksi Bakiye Koruması', status: 'GEÇTİ (Bakiye >= 0)', tag: 'Finansal' },
                  { label: 'TST-04: Deadlock Önleme Çapraz Transfer', status: 'GEÇTİ (0 Kilitlenme)', tag: 'Performans' },
                  { label: 'TST-05: 10 dk / 5 İşlem Hız Limiti (Velocity)', status: 'GEÇTİ (429 Engeli)', tag: 'Risk' },
                  { label: 'TST-06: Maker-Checker Eşik ve Yetki Ayırımı', status: 'GEÇTİ (Bloke Bakiye)', tag: 'Uyum' },
                  { label: 'TST-07: Gün Sonu Mutabakatı & Append-Only', status: 'GEÇTİ (%0 Sapma)', tag: 'Denetim' },
                ].map((t, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl border border-line/60 p-2.5">
                    <span className="font-medium text-ink-900">{t.label}</span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ ACCORDION FAQ SECTION ══════════ */}
      <section id="sss" className="py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-6">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-copper-600">Merak Edilenler</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink-950 sm:text-4xl">
              Sıkça Sorulan Sorular
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              PayGuard mimarisinin teknik ve fonksiyonel detayları hakkında en çok sorulan başlıklar.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index
              return (
                <div key={index} className="accordion">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="accordion-trigger"
                    data-state={isOpen ? 'open' : 'closed'}
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-semibold text-ink-950">{faq.q}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                  {isOpen && (
                    <div className="accordion-content">
                      <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════ CTA BANNER ══════════ */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-ink-950 py-16 text-white">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <span className="inline-block rounded-full bg-copper-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-copper-300">
            Hemen Deneyin
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Demo şirket hesabı MEGA ile anında test edin.
          </h2>
          <p className="mt-3 text-sm text-white/70 max-w-xl mx-auto">
            Merkez yönetici, risk yöneticisi, denetçi veya bayi operatörü rolleriyle sisteme giriş yaparak tüm akışları canlı deneyimleyin.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link to="/login" className="btn-primary bg-white text-ink-950 hover:bg-paper hover:text-ink-950 px-7 py-3.5 text-base">
              Giriş Ekranına Git <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════ FOOTER ══════════ */}
      <footer className="border-t border-line bg-paper py-10 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4 text-brand-700" />
            <span className="font-display font-semibold text-ink-900">PayGuard</span>
            <span>— Çok Kiracılı B2B Bayi Cüzdanı Platformu</span>
          </div>
          <p>© 2026 PayGuard. Yazılım Kalite ve Güvence Standartları Dersi Projesidir.</p>
        </div>
      </footer>
    </div>
  )
}
