import { ArrowDownLeft, ArrowUpRight, BadgeCheck, CircleCheck, CircleDollarSign, Clock3, ShieldCheck, Wallet } from 'lucide-react'

const steps = [
  { n: '01', title: 'Cüzdanı seçin', text: 'Gönderen ve alıcı bayi cüzdanlarını kontrol edin; kullanılabilir ve bloke bakiyeyi görün.' },
  { n: '02', title: 'İşlemi başlatın', text: 'Tutarı ve işlem bilgisini girin. İzinli hesap ve işlem limitleri sistem tarafından değerlendirilir.' },
  { n: '03', title: 'Gerekirse onaya gönderin', text: 'Onay eşiği aşılırsa tutar ayrılır ve işlem ikinci yetkiliye sunulur.' },
  { n: '04', title: 'Sonucu izleyin', text: 'İşlem durumu ve bakiye hareketi cüzdan görünümü ile raporlara yansır.' },
]

export default function ProductPage() {
  return (
    <>
      <section className="bg-[radial-gradient(ellipse_at_75%_0%,rgba(47,107,88,.1),transparent_36%),linear-gradient(180deg,#fffdf9,#faf8f5)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="w-full">
            <span className="text-xs font-bold uppercase tracking-[.15em] text-brand-700">Ürün görünümü · İşlemden sonuca</span>
            <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-[2.75rem]">
              Her bakiye hareketi için net bir işlem yolu.
            </h1>
            <p className="mt-4 max-w-5xl text-base leading-7 text-slate-600 sm:text-lg">
              Cüzdanı seçin, transferi başlatın, gerekiyorsa yetkili onayını alın ve sonucu defterde izleyin. PayGuard finans akışını anlaşılır adımlara böler.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_28px_80px_-42px_rgba(15,23,42,.32)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#fffdfa] px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white">
                  <Wallet className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">Transfer ayrıntısı</p>
                  <p className="text-xs text-slate-500">BAYI-001 → BAYI-014 · Örnek işlem</p>
                </div>
              </div>
              <span className="rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-800">İkinci onay bekliyor</span>
            </div>
            <div className="grid gap-0 md:grid-cols-[1.2fr_.8fr]">
              <div className="p-6 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Transfer tutarı</p>
                <p className="mt-1.5 font-display text-4xl font-semibold tracking-tight text-slate-950">₺ 75.000,00</p>
                <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Gönderen cüzdan</p>
                    <p className="mt-1 text-sm font-bold text-slate-900">Kadıköy Merkez</p>
                    <p className="mt-1 text-xs text-slate-500">Kullanılabilir ₺1.450.000</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Alıcı cüzdan</p>
                    <p className="mt-1 text-sm font-bold text-slate-900">Alsancak Kordon</p>
                    <p className="mt-1 text-xs text-slate-500">Aktif bayi cüzdanı</p>
                  </div>
                </div>
                <div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50/80 p-4">
                  <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div>
                    <p className="text-sm font-bold text-amber-900">Maker-checker kontrolü</p>
                    <p className="mt-1 text-sm leading-6 text-amber-900/80">
                      Tutar onay eşiğini geçti. Para ayrıldı; işlem onaylanana veya reddedilene kadar tamamlanmaz.
                    </p>
                  </div>
                </div>
              </div>
              <aside className="border-t border-slate-100 bg-slate-50/70 p-6 md:border-l md:border-t-0">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">İşlem zaman çizelgesi</p>
                <div className="mt-5 space-y-5">
                  {[
                    { icon: CircleCheck, title: 'Talep oluşturuldu', meta: 'Operatör · 10:42', done: true },
                    { icon: ShieldCheck, title: 'Limit kontrolü tamamlandı', meta: 'Risk kuralı · 10:42', done: true },
                    { icon: BadgeCheck, title: 'Yetkili onayı bekleniyor', meta: 'Onay masası', done: false },
                  ].map(({ icon: Icon, title, meta, done }) => (
                    <div key={title} className="flex gap-3">
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done ? 'bg-brand-100 text-brand-800' : 'bg-amber-100 text-amber-800'}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{meta}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-xs font-bold text-slate-700">İşlem kaydı</p>
                  <p className="mt-1 font-mono text-xs text-slate-500">TX-2026-000184 · TRY</p>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="w-full">
          <span className="text-xs font-bold uppercase tracking-[.15em] text-brand-700">Nasıl işler?</span>
          <h2 className="mt-2 font-display text-3xl font-semibold text-slate-950 sm:text-4xl">Dört adımda kontrollü transfer</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <article key={step.n} className="rounded-2xl border border-slate-200 bg-white p-6">
              <span className="font-mono text-sm font-bold text-copper-600">{step.n}</span>
              <h3 className="mt-4 text-base font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{step.text}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { icon: ArrowDownLeft, title: 'Gelen ve giden hareket', text: 'Bakiye değişimini işlem türü ve durumuyla inceleyin.' },
            { icon: CircleDollarSign, title: 'Ayrılmış tutar', text: 'Onay bekleyen tutar kullanılabilir bakiyeden ayrı izlenir.' },
            { icon: ArrowUpRight, title: 'Raporlara yansıma', text: 'Tamamlanan işlemler rapor ve denetim görünümüne taşınır.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3.5 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
              <div>
                <p className="text-base font-bold text-slate-900">{title}</p>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
