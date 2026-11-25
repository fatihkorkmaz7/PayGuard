import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, CircleHelp, Layers, ShieldCheck } from 'lucide-react'

const sections = [
  {
    id: 'platform',
    title: 'Platform ve hesaplar',
    summary: 'Çalışma alanı, roller ve demo giriş adımları',
    items: [
      {
        q: 'PayGuard ne için kullanılır?',
        a: 'PayGuard, merkez ve bayi ekiplerinin cüzdan bakiyelerini, şirket içi transferleri, onayları ve finansal kayıtları yönetmesi için hazırlanmış B2B çalışma alanıdır.',
      },
      {
        q: 'Sistemde hangi kullanıcı rolleri var?',
        a: 'Sistemde Süper Yönetici, Merkez Yönetici, Risk Yöneticisi, Baş Denetçi, Bayi Müdürü ve Bayi Operatörü rolleri bulunur. Her rolün ekran ve işlem yetkileri farklıdır.',
      },
      {
        q: 'Demo hesabına nasıl giriş yaparım?',
        a: 'Giriş ekranında MEGA şirket kodunu kullanın ve hızlı seçim kartlarından istediğiniz profili seçin. Seçilen kullanıcıya ait demo bilgileri formda otomatik doldurulur.',
      },
    ],
  },
  {
    id: 'transfer',
    title: 'Transfer ve onay',
    summary: 'Yüksek tutar eşiği, çift onay ve bakiye güvenliği',
    items: [
      {
        q: 'Yüksek tutarlı transfer nasıl çalışır?',
        a: 'Şirketin risk kuralında tanımlı onay eşiği aşılırsa transfer onay bekleyen duruma alınır ve tutar ayrılır. Yetkili kullanıcı talebi onaylayabilir veya reddedebilir.',
      },
      {
        q: 'Transferi başlatan kullanıcı kendi işlemini onaylayabilir mi?',
        a: 'Hayır. Maker-checker (görevler ayrılığı) kuralı gereği işlemi başlatan kişi aynı transferin onayını veremez; farklı bir yetkili onaylamalıdır.',
      },
      {
        q: 'Transfer başarısız olursa veya reddedilirse bakiye ne olur?',
        a: 'İşlem durumu ve defter hareketleri güncellenir. Onay bekleyen talep reddedildiğinde ayrılmış tutar gönderici cüzdanın kullanılabilir bakiyesine geri aktarılır.',
      },
    ],
  },
  {
    id: 'risk',
    title: 'Risk ve finans kayıtları',
    summary: 'Limit kuralları, mutabakat ve denetim izi',
    items: [
      {
        q: 'Hangi risk kontrolleri uygulanabilir?',
        a: 'Tekil işlem tutarı, günlük transfer toplamı, belirli zaman aralığındaki işlem sayısı (velocity) ve ihlal sayısına bağlı otomatik bayi dondurma kuralları canlı olarak yapılandırılabilir.',
      },
      {
        q: 'Mutabakat neyi karşılaştırır?',
        a: 'Gün sonu mutabakatı, tüm cüzdanların güncel ve bloke bakiyelerini muhasebe defterindeki toplam giriş-çıkış hareketleriyle karşılaştırarak olası farkları raporlar.',
      },
      {
        q: 'İşlem geçmişi ve denetim kayıtları nerede?',
        a: 'Son hareketler özet panelinde görüntülenir. Detaylı işlem geçmişi, dijital dekontlar, mutabakat ve SHA-256 hash zincirli denetim kayıtları Raporlar ekranından incelenir.',
      },
    ],
  },
]

export default function FaqPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [openQuestion, setOpenQuestion] = useState<string>('PayGuard ne için kullanılır?')

  const visibleSections =
    selectedCategory === 'all'
      ? sections
      : sections.filter((section) => section.id === selectedCategory)

  return (
    <>
      <section className="border-b border-[#e8e2da] bg-[radial-gradient(ellipse_at_78%_0%,rgba(47,107,88,.1),transparent_38%),linear-gradient(180deg,#fffdf9,#faf8f5)]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="w-full">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-brand-700">
              <CircleHelp className="h-4 w-4 text-brand-700" />
              Yardım merkezi
            </span>
            <h1 className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-[2.6rem]">
              Sıkça sorulan sorular
            </h1>
            <p className="mt-3 max-w-5xl text-base leading-7 text-slate-600">
              PayGuard’ın hesap yapısı, kontrollü transfer akışları, onay mekanizması ve finansal denetim kayıtlarına dair net yanıtlar.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[290px_1fr] lg:items-start lg:gap-10">
          {/* Sol Kategori ve Hızlı Erişim Paneli */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between px-1.5 pb-3">
                <p className="text-xs font-bold uppercase tracking-[.14em] text-brand-700">Konu başlıkları</p>
                {selectedCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className="text-xs font-semibold text-brand-700 hover:underline"
                  >
                    Tümü
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition ${
                    selectedCategory === 'all'
                      ? 'border-brand-300 bg-brand-50/70 text-brand-900'
                      : 'border-transparent text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Layers className="h-4 w-4 shrink-0 text-brand-700" />
                  <span className="text-sm font-semibold">Tüm konular</span>
                  <span className="ml-auto text-xs font-medium text-slate-500">9</span>
                </button>
                {sections.map((section) => {
                  const isSelected = selectedCategory === section.id
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(isSelected ? 'all' : section.id)
                        setOpenQuestion(section.items[0].q)
                      }}
                      className={`w-full rounded-xl border px-3.5 py-3 text-left transition ${
                        isSelected
                          ? 'border-brand-300 bg-brand-50/70'
                          : 'border-slate-100 bg-slate-50/50 hover:border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">{section.title}</p>
                        <span className="text-xs font-semibold text-slate-400">{section.items.length}</span>
                      </div>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">{section.summary}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-brand-200/80 bg-brand-50/60 p-5">
              <div className="flex items-center gap-2 text-brand-800">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <p className="text-sm font-bold">Canlı sistemi deneyin</p>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                Hazır demo rolleriyle giriş yaparak transfer, onay ve mutabakat ekranlarını doğrudan inceleyin.
              </p>
              <Link to="/login" className="btn-primary mt-3.5 w-full !rounded-xl !py-2.5 text-sm">
                Giriş ekranına git <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>

          {/* Sağ Akordeon Soru Listesi */}
          <div className="space-y-7">
            {visibleSections.map((section) => (
              <div key={section.id}>
                <div className="mb-3 flex items-baseline justify-between gap-4 border-b border-slate-200/90 pb-2">
                  <h2 className="font-display text-2xl font-semibold text-slate-950">{section.title}</h2>
                  <span className="text-xs font-semibold text-slate-500">{section.items.length} soru</span>
                </div>
                <div className="space-y-2.5">
                  {section.items.map(({ q, a }) => {
                    const active = openQuestion === q
                    return (
                      <article
                        key={q}
                        className={`overflow-hidden rounded-2xl border bg-white transition ${
                          active ? 'border-brand-300 shadow-card' : 'border-slate-200/90 hover:border-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenQuestion(active ? '' : q)}
                          aria-expanded={active}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                        >
                          <span className="text-base font-semibold leading-6 text-slate-900">{q}</span>
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                              active ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform ${active ? 'rotate-180' : ''}`} />
                          </span>
                        </button>
                        {active && (
                          <div className="border-t border-slate-100 bg-slate-50/40 px-5 pb-4 pt-3">
                            <p className="text-[15px] leading-7 text-slate-700">{a}</p>
                          </div>
                        )}
                      </article>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
