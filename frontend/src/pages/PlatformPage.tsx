import { ArrowUpDown, Building2, ChartNoAxesCombined, CircleDollarSign, ClipboardCheck, Fingerprint, Gauge, ShieldCheck, Wallet } from 'lucide-react'

const modules = [
  { icon: Wallet, label: '01 · Bakiye yönetimi', title: 'Bayi cüzdanları', text: 'Her bayi için ayrı bakiye ve bloke tutar görünümü. Merkez ekip dağılımı tek ekrandan izler; bayi kullanıcıları kendi kapsamlarında işlem yapar.' },
  { icon: ArrowUpDown, label: '02 · Para hareketi', title: 'Kontrollü transferler', text: 'Kaynak ve hedef cüzdanı seçin, tutarı girin ve işlemi başlatın. İzin listesi ve risk kuralları aktarım öncesinde devreye girer.' },
  { icon: ClipboardCheck, label: '03 · İkinci göz', title: 'Maker-checker onayı', text: 'Belirlenen eşiği aşan işlemler onaya yönlenir. İşlemi başlatan kullanıcı kendi talebini onaylayamaz.' },
  { icon: Gauge, label: '04 · Kural yönetimi', title: 'Risk ve hız limitleri', text: 'Tek işlem limiti, günlük tutar ve kısa süredeki işlem sayısı için kurallar tanımlayın; ihlalleri görünür kılın.' },
  { icon: ChartNoAxesCombined, label: '05 · Operasyon görünümü', title: 'Rapor ve mutabakat', text: 'Transfer akışlarını, bakiye durumlarını ve gün sonu kontrol sonuçlarını raporlama alanında takip edin.' },
  { icon: Fingerprint, label: '06 · Denetim izi', title: 'Kim, ne zaman, ne yaptı?', text: 'Finansal hareketlerin ve kritik işlemlerin kayıtları operasyon ve denetim ekiplerine izlenebilirlik sağlar.' },
]

export default function PlatformPage() {
  return (
    <>
      <section className="bg-[radial-gradient(ellipse_at_85%_0%,rgba(47,107,88,.11),transparent_36%),linear-gradient(180deg,#fffdf9,#faf8f5)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="w-full">
            <span className="text-xs font-bold uppercase tracking-[.15em] text-brand-700">Platform · Tek finans çalışma alanı</span>
            <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-[2.75rem]">
              Bayi finans akışlarının tamamı, ortak bir kontrol düzleminde.
            </h1>
            <p className="mt-4 max-w-5xl text-base leading-7 text-slate-600 sm:text-lg">
              PayGuard merkez ekiplerine bakiye görünürlüğü ve operasyon kontrolü; bayi ekiplerine rol kapsamları içinde transfer ve bakiye işlemleri sunar.
            </p>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white/85 p-5">
              <Building2 className="h-5 w-5 text-brand-700" />
              <p className="mt-3 text-base font-bold text-slate-900">Merkez ve bayi</p>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">Ayrı roller, aynı kontrollü yapı.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white/85 p-5">
              <CircleDollarSign className="h-5 w-5 text-brand-700" />
              <p className="mt-3 text-base font-bold text-slate-900">Bakiye ve işlem</p>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">Cüzdan bakiyeleri ve transfer adımları birlikte.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white/85 p-5">
              <ShieldCheck className="h-5 w-5 text-brand-700" />
              <p className="mt-3 text-base font-bold text-slate-900">Yetki ve kontrol</p>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">Rol kuralları ve onay gereksinimleri akışta.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-9 w-full">
          <span className="text-xs font-bold uppercase tracking-[.15em] text-brand-700">Birbiriyle çalışan modüller</span>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Operasyonun temel taşları</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-600">
            Her modül tek bir işi netleştirir; birlikte bayi finans sürecinin uçtan uca görünmesini sağlar.
          </p>
        </div>
        <div className="grid auto-rows-fr gap-5 md:grid-cols-2 lg:grid-cols-3">
          {modules.map(({ icon: Icon, label, title, text }) => (
            <article key={title} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-card">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-800">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[.12em] text-copper-600">{label}</p>
              <h3 className="mt-1.5 text-base font-bold leading-6 text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
