import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, CircleDollarSign, LockKeyhole, Network, ShieldCheck, Wallet } from 'lucide-react'

const metrics = [
  { value: 'Tek defter', label: 'Merkez ve bayi hareketleri tek kaynakta' },
  { value: 'Çift kontrol', label: 'Yüksek tutarlı işlemlerde yetkili onayı' },
  { value: 'Tam iz', label: 'Tüm finansal olaylarda denetim kaydı' },
]

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-[#e8e2da] bg-[radial-gradient(ellipse_at_78%_10%,rgba(47,107,88,.12),transparent_34%),linear-gradient(180deg,#fffdf9_0%,#faf8f5_100%)]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_.92fr] lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[.14em] text-brand-800">
              <span className="h-2 w-2 rounded-full bg-brand-600" />
              Bayi finans operasyonları
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem]">
              Bayi bakiyelerini tek bir <span className="text-brand-700">kontrollü akışta</span> yönetin.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              PayGuard; bayi cüzdanlarını, şirket içi transferleri ve onay süreçlerini ortak bir finansal çalışma alanında birleştirir. Her hareket görünür, her kritik adım kontrollüdür.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" className="btn-primary !rounded-xl !px-6 !py-3.5 text-sm sm:text-base">
                Giriş ekranına git <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/platform" className="btn-secondary !rounded-xl !px-6 !py-3.5 text-sm sm:text-base">
                Platformu tanıyın <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-slate-200 pt-5 text-sm font-medium text-slate-600">
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-brand-700" />Cüzdan bazlı bakiye takibi</span>
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-brand-700" />Maker-checker onayı</span>
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-brand-700" />Denetim kayıtları</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[580px]">
            <div className="absolute -inset-5 rounded-[2rem] bg-brand-700/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_32px_90px_-42px_rgba(15,23,42,.35)]">
              <div className="flex items-center justify-between border-b border-slate-100 bg-[#fffdfa] px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white">
                    <Wallet className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Finans masası</p>
                    <p className="text-xs text-slate-500">Merkez · MegaGross</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Sistem hazır</span>
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-[.12em] text-slate-400">Konsolide cüzdan bakiyesi</p>
                <div className="mt-1.5 flex items-end justify-between gap-3">
                  <strong className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                    ₺ 14.280.500<span className="text-xl text-slate-400">,00</span>
                  </strong>
                  <span className="mb-1 text-xs font-semibold text-brand-700">50 bayi cüzdanı</span>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#faf8f5] p-3.5">
                    <span className="block text-xs text-slate-500">Bloke tutar</span>
                    <strong className="mt-1 block text-sm text-slate-900">₺ 186.400</strong>
                  </div>
                  <div className="rounded-xl bg-[#faf8f5] p-3.5">
                    <span className="block text-xs text-slate-500">Onay sırası</span>
                    <strong className="mt-1 block text-sm text-amber-700">3 işlem</strong>
                  </div>
                  <div className="rounded-xl bg-[#faf8f5] p-3.5">
                    <span className="block text-xs text-slate-500">Mutabakat</span>
                    <strong className="mt-1 block text-sm text-emerald-700">Kontrol edildi</strong>
                  </div>
                </div>
                <div className="mt-6">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">Son finans hareketleri</span>
                    <span className="text-xs text-slate-400">Örnek görünüm</span>
                  </div>
                  {[
                    { name: 'Kadıköy Merkez', action: 'Bayi transferi', amount: '− ₺125.000', state: 'Onaylandı', color: 'text-emerald-700' },
                    { name: 'Beşiktaş Şubesi', action: 'Bakiye yükleme', amount: '+ ₺50.000', state: 'Tamamlandı', color: 'text-emerald-700' },
                    { name: 'Alsancak Bayi', action: 'Bayi transferi', amount: '− ₺75.000', state: 'Onay bekliyor', color: 'text-amber-700' },
                  ].map((row) => (
                    <div key={row.name} className="grid grid-cols-[1fr_auto] items-center gap-2 border-t border-slate-100 py-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{row.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{row.action}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold tabular-nums text-slate-900">{row.amount}</p>
                        <p className={`mt-0.5 text-xs font-semibold ${row.color}`}>{row.state}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-brand-700" />
                Kontrollü işlem · İzlenebilir bakiye defteri
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-0 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {metrics.map((item, index) => (
            <div key={item.value} className={`py-7 ${index ? 'border-t border-slate-100 sm:border-l sm:border-t-0 sm:pl-8' : ''}`}>
              <strong className="font-display text-2xl font-semibold text-slate-950">{item.value}</strong>
              <p className="mt-1.5 text-sm text-slate-600">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="w-full">
          <span className="text-xs font-bold uppercase tracking-[.15em] text-brand-700">PayGuard yaklaşımı</span>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Paranın hareket ettiği her adım aynı sistemde.
          </h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-600">
            Cüzdan yönetiminden onaya ve mutabakata kadar ekiplerin ihtiyaç duyduğu temel finans akışları bir arada çalışır.
          </p>
        </div>
        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {[
            { icon: CircleDollarSign, title: 'Cüzdan ve transfer', text: 'Bayi bakiyelerini görüntüleyin, izinli hesaplar arasında kontrollü transfer başlatın.' },
            { icon: Network, title: 'İş akışı ve onay', text: 'Yetki sınırlarını koruyun; onay gerektiren işlemleri ayrı bir masada değerlendirin.' },
            { icon: LockKeyhole, title: 'Kayıt ve görünürlük', text: 'İşlem durumlarını izleyin, risk kurallarını ve raporları aynı çalışma alanından yönetin.' },
          ].map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_10px_30px_-24px_rgba(15,23,42,.25)]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-800">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <Link to="/platform" className="inline-flex items-center gap-2 text-sm font-bold text-brand-800 hover:text-brand-600">
            Platform özelliklerini inceleyin <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  )
}
