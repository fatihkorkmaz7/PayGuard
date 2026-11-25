import { Link } from 'react-router-dom'
import { ArrowRight, Landmark, Scale, ShieldCheck, Wallet } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const features = [
  {
    icon: Wallet,
    title: 'Bayi cüzdanı',
    text: 'Her bayi için ayrı bakiye, bloke tutar ve whitelist. Yükleme işlemleri idempotency anahtarıyla tekrar etmez.',
  },
  {
    icon: Scale,
    title: 'Maker-checker',
    text: '50.000 ₺ üzeri transferler ikinci onaya düşer. Aynı kişi hem başlatıp hem onaylayamaz.',
  },
  {
    icon: ShieldCheck,
    title: 'Risk ve denetim',
    text: 'Hız limiti, günlük tavan ve hash zincirli audit kaydı. Gün sonunda cüzdan ile defter mutabık mı, ekranda görünür.',
  },
]

export default function LandingPage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-paper text-ink-950">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-950 text-white">
            <Landmark className="h-4 w-4" />
          </span>
          <span className="font-display text-2xl">PayGuard</span>
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <a href="#yetenekler" className="hidden px-3 py-2 text-slate-600 hover:text-ink-950 sm:inline">
            Yetenekler
          </a>
          {user ? (
            <Link to="/dashboard" className="btn-primary">
              Panele git
            </Link>
          ) : (
            <Link to="/login" className="btn-primary">
              Giriş yap
            </Link>
          )}
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-end gap-10 px-5 pb-16 pt-8 lg:grid-cols-[1.2fr_0.8fr] lg:pt-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-copper-600">B2B ödeme masası</p>
          <h1 className="mt-4 max-w-xl font-display text-5xl leading-[1.05] text-ink-950 sm:text-6xl">
            Merkez, bayi bakiyesini tek yerden yönetir.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600">
            PayGuard, çok şirketli bir cüzdan platformudur. Yükleme, transfer, risk kararı ve mutabakat aynı kayıt zincirinde kalır.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login" className="btn-primary gap-2">
              Çalışma alanına gir <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#yetenekler" className="btn-ghost">
              Nasıl çalışır
            </a>
          </div>
        </div>
        <div className="panel p-6">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-slate-500">
            <span>MegaGross</span>
            <span>Canlı defter</span>
          </div>
          <p className="mt-6 font-display text-4xl">₺ 12.480.220,40</p>
          <p className="mt-1 text-sm text-slate-500">50 bayi cüzdanının kullanılabilir bakiyesi</p>
          <div className="mt-6 space-y-3 text-sm">
            {[
              ['Bekleyen onay', '3 transfer'],
              ['Bloke', '₺ 186.400,00'],
              ['Son mutabakat', 'Defter dengede'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between border-t border-line pt-3">
                <span className="text-slate-500">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="yetenekler" className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-3">
          {features.map((item) => {
            const Icon = item.icon
            return (
              <article key={item.title}>
                <Icon className="h-5 w-5 text-brand-700" />
                <h2 className="mt-4 font-display text-2xl">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-3xl">Demo şirket kodu MEGA.</h2>
          <p className="mt-2 text-sm text-slate-600">Merkez, risk, denetçi ve bayi hesaplarıyla giriş ekranından devam edin.</p>
        </div>
        <Link to="/login" className="btn-primary">
          Giriş ekranı
        </Link>
      </section>
    </div>
  )
}
