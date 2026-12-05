import {
  Database,
  Fingerprint,
  KeyRound,
  Lock,
  Scale,
  ShieldAlert,
} from 'lucide-react'

const PILLARS = [
  {
    icon: Lock,
    title: 'Çok Kiracılı Veri İzolasyonu (Multi-Tenant)',
    text: 'Her kurumsal şirketin verisi JWT oturumundan okunan company_id ile sunucu tarafında zorunlu filtrelenir; şirketler arası veri erişimi %0 (403 Forbidden) olarak engellenir.',
  },
  {
    icon: Database,
    title: 'Atomik Bakiye Koruması ve %0 Eksi Bakiye',
    text: 'Eşzamanlı tüm transferlerde cüzdan bakiyeleri kontrollü işlem kilidiyle sırayla işlenir; sistem seviyesindeki bakiye güvencesi çifte harcamayı, kilitlenmeyi ve eksi bakiyeyi kesin olarak engeller.',
  },
  {
    icon: Scale,
    title: 'Görevler Ayrılığı (Maker–Checker)',
    text: '50.000 ₺ üzeri transferler otomatik bloke edilerek Onay Masasına düşer. Servis katmanındaki initiated_by != approved_by kuralıyla başlatan kişi kendi işlemini onaylayamaz.',
  },
  {
    icon: ShieldAlert,
    title: 'Gerçek Zamanlı Risk & Fraud Motoru',
    text: 'Tekil/günlük limitler, son 10 dakikada maksimum 5 işlem (Velocity) kuralı ve 3 ardışık ihlalde otomatik cüzdan dondurma (Auto-Freeze) para çıkmadan önce senkron çalışır.',
  },
  {
    icon: Fingerprint,
    title: 'Append-Only Defter & SHA-256 Zinciri',
    text: 'Geçmiş muhasebe hareketleri ve denetim kayıtları asla silinmez; hatalı işlemler Ters Kayıt (Reversal) ile düzeltilir ve tüm denetim kayıtları SHA-256 hash zinciriyle doğrulanır.',
  },
  {
    icon: KeyRound,
    title: 'Kimlik Doğrulama, 2FA & Idempotency',
    text: 'Parolalar bcrypt ile saklanır, 5 hatalı girişte hesap kilitlenir ve isteğe bağlı 2FA desteklenir. Her finansal istek X-Idempotency-Key ile mükerrer çekime karşı korunur.',
  },
]

export default function SecurityPage() {
  return (
    <>
      <section className="border-b border-line bg-[radial-gradient(ellipse_at_80%_0%,rgba(22,63,53,.10),transparent_40%),linear-gradient(180deg,#fffdf9,#faf8f5)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="w-full">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-[.14em] text-brand-800">
              Güvenlik · Security-by-Design
            </span>
            <h1 className="mt-4 w-full font-display text-3xl font-semibold leading-tight tracking-tight text-ink-950 sm:text-4xl lg:text-[2.35rem] xl:text-[2.6rem]">
              Güvenlik sonradan eklenen bir yama değil, <span className="text-brand-700">mimarinin çekirdeğidir</span>.
            </h1>
            <p className="mt-4 w-full text-base leading-7 text-slate-600 sm:text-lg">
              PayGuard; finansal veri bütünlüğü, şirketler arası izolasyon, kriptografik denetim izi ve %0 sapmalı mutabakat ilkeleriyle tasarımdan itibaren güvenli geliştirilmiştir.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-200/70">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-base font-bold text-ink-950">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
