import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, Layers, ShieldCheck } from 'lucide-react'
import { PageHero } from '../components/PublicUi'

const sections = [
  {
    id: 'platform',
    title: 'Platform ve Bayi Ağı',
    summary: 'Çalışma alanı, harita, roller ve bildirimler',
    items: [
      {
        q: 'PayGuard ne için kullanılır?',
        a: 'PayGuard, 50+ şubeli şirketlerin bayi cüzdan bakiyelerini, Türkiye genelindeki şube haritasını, izinli B2B transferleri, çift onay süreçlerini ve finansal denetim kayıtlarını tek merkezden yönetmesi için geliştirilmiş çok kiracılı B2B platformudur.',
      },
      {
        q: 'Sistemde hangi kullanıcı rolleri var ve bildirimler nasıl çalışır?',
        a: 'Süper Yönetici, Merkez Yönetici, Risk Yöneticisi, Baş Denetçi, Bayi Müdürü ve Bayi Operatörü rolleri bulunur. Her rolün ekran yetkisi ve Bildirim Merkezi kendi kapsamına göre izole çalışır; şube kullanıcıları yalnızca kendi şubesine ait hareketleri ve bildirimleri görür.',
      },
      {
        q: 'Şirket Merkezi haritasında neler izlenebilir?',
        a: 'Şirket Merkezi ekranındaki gerçek Türkiye haritası üzerinde 50 bağlı şube 25+ farklı şehirde canlı bakiye, bloke tutar ve aktif/dondurulmuş durum pinleriyle izlenir; herhangi bir pine tıklayarak doğrudan o şubenin detayına inilebilir.',
      },
    ],
  },
  {
    id: 'transfer',
    title: 'Transfer, Yükleme ve Onay',
    summary: 'Whitelist, canlı ön kontrol, çift onay ve toplu dağıtım',
    items: [
      {
        q: 'Bayiler istedikleri herhangi bir IBAN’a para gönderebilir mi?',
        a: 'Hayır. Serbest IBAN girişi tasarımdan kaldırılmıştır. Her şube yalnızca genel merkezin önceden onaylayıp İzinli Alıcı (Whitelist) listesinde aktif ettiği şube cüzdanlarına transfer başlatabilir.',
      },
      {
        q: '50.000 ₺ üzerindeki transferler nasıl işlenir?',
        a: 'Tutar onay eşiğini aştığında para karşıya hemen geçmez; göndericinin bloke (reserved) alanına alınır ve Onay Masasına düşer. Maker–Checker (görevler ayrılığı) gereği işlemi başlatan kişi kendi talebini onaylayamaz; farklı yetkili onaylayınca aktarım tamamlanır, reddederse tutar anında iade edilir.',
      },
      {
        q: 'Bakiye yükleme ve toplu dağıtım nasıl yapılır?',
        a: 'Bayiler 3D Secure Sanal POS ile kendi cüzdanlarına tekil yükleme yapabilir; Süper/Merkez Yöneticiler ise Toplu Dağıtım (Batch Top-Up) sekmesinden seçili aktif bayilere tek seferde Idempotency-Key korumalı atomik bütçe dağıtabilir.',
      },
    ],
  },
  {
    id: 'risk',
    title: 'Risk, Mutabakat ve Denetim',
    summary: 'Droplist limit kuralları, Ters Kayıt ve SHA-256 zinciri',
    items: [
      {
        q: 'Risk ve Fraud kuralları canlı olarak değiştirilebilir mi?',
        a: 'Evet. Risk Yöneticisi, Risk Kuralları sayfasındaki droplist menülerinden tekil işlem limiti, günlük tavan, çift onay eşiği, 10 dakikalık işlem sıklığı (Velocity) ve otomatik dondurma eşiklerini 0 saniye kesintiyle güncelleyebilir.',
      },
      {
        q: 'Hatalı bir işlem yapılırsa geçmiş kayıt silinebilir mi?',
        a: 'Asla. Muhasebe defteri (ledger_entries) ve denetim izi (audit_logs) yalnızca eklenebilir (Append-Only) tasarlanmıştır. Hatalı işlemler silinmez; yetkili yönetici tarafından Ters Kayıt (Reversal) oluşturularak dengelenir.',
      },
      {
        q: 'Mutabakat ve SHA-256 doğrulama neyi kanıtlar?',
        a: 'Gün sonu mutabakatı tüm 50 şubenin kullanılabilir + bloke bakiyesini muhasebe defteriyle karşılaştırarak %0 sapmayı doğrular. "SHA-256 Doğrula" butonu ise tüm denetim kayıtlarının kriptografik hash zincirinin kırılmadığını (%100 bütünlük) tek tıkla kanıtlar.',
      },
    ],
  },
]

export default function FaqPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [openQuestion, setOpenQuestion] = useState<string>(sections[0].items[0].q)

  const totalQuestions = sections.reduce((acc, s) => acc + s.items.length, 0)
  const visibleSections =
    selectedCategory === 'all'
      ? sections
      : sections.filter((section) => section.id === selectedCategory)

  return (
    <>
      <PageHero
        eyebrow="YARDIM MERKEZİ · SSS"
        title="Merak edilen tüm detaylar, net ve güncel yanıtlarla."
        desc="PayGuard’ın bayi ağı, kontrollü transfer akışları, çift onay mekanizması, risk kuralları ve SHA-256 denetim kayıtlarına dair güncel yanıtlar."
        stats={[
          { value: `${sections.length} Kategori`, label: 'Konu bazlı hızlı erişim' },
          { value: `${totalQuestions} Yanıt`, label: 'Güncel operasyon rehberi' },
          { value: '%0 Sapma', label: 'Doğrulanabilir denetim izi' },
        ]}
      />

      <section className="bg-[linear-gradient(180deg,#EDF4FF_0%,#E7F0FD_100%)] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[290px_1fr] lg:items-start lg:gap-10">
          {/* Sol Kategori ve Hızlı Erişim Paneli */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#172430]/14 bg-[#F4F8FF]/80 p-4 shadow-sm backdrop-blur-md">
              <div className="mb-2 flex items-center justify-between px-1.5">
                <span className="text-[11px] font-bold uppercase tracking-[.14em] text-[#1E40AF]">Kategoriler</span>
                <span className="text-xs font-semibold text-slate-500">{totalQuestions} soru</span>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all')
                    setOpenQuestion(sections[0].items[0].q)
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition ${
                    selectedCategory === 'all'
                      ? 'border-[#1E40AF]/35 bg-[#DCEBFE]/85 text-[#0C1118]'
                      : 'border-transparent text-slate-700 hover:bg-[#E7F0FD]'
                  }`}
                >
                  <Layers className="h-4 w-4 shrink-0 text-[#1E40AF]" />
                  <span className="text-sm font-semibold">Tüm konular</span>
                  <span className="ml-auto text-xs font-medium text-slate-500">{totalQuestions}</span>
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
                          ? 'border-[#1E40AF]/35 bg-[#DCEBFE]/85'
                          : 'border-[#172430]/10 bg-[#EDF4FF]/65 hover:border-[#1E40AF]/25 hover:bg-[#E7F0FD]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-ink-950">{section.title}</p>
                        <span className="text-xs font-semibold text-slate-500">{section.items.length}</span>
                      </div>
                      <p className="mt-0.5 text-xs leading-5 text-slate-600">{section.summary}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#172430]/15 bg-[#DCEBFE]/75 p-5 backdrop-blur-md">
              <div className="flex items-center gap-2 text-[#172430]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#1E40AF]" />
                <p className="text-sm font-bold">Canlı sistemi inceleyin</p>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                Hazır demo rolleriyle giriş yaparak harita, transfer, onay ve mutabakat ekranlarını doğrudan deneyin.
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
                <div className="mb-3 flex items-baseline justify-between gap-4 border-b border-[#172430]/12 pb-2">
                  <h2 className="font-display text-2xl font-semibold text-ink-950">{section.title}</h2>
                  <span className="text-xs font-semibold text-slate-500">{section.items.length} soru</span>
                </div>
                <div className="space-y-2.5">
                  {section.items.map(({ q, a }) => {
                    const active = openQuestion === q
                    return (
                      <article
                        key={q}
                        className={`overflow-hidden rounded-2xl border backdrop-blur-md transition ${
                          active
                            ? 'border-[#1E40AF]/35 bg-[#F4F8FF] shadow-[0_8px_24px_-10px_rgba(12,17,24,0.12)]'
                            : 'border-[#172430]/14 bg-[#F4F8FF]/75 hover:border-[#172430]/28 hover:bg-[#F4F8FF]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenQuestion(active ? '' : q)}
                          aria-expanded={active}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                        >
                          <span className="text-base font-semibold leading-6 text-ink-950">{q}</span>
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                              active ? 'bg-[#DCEBFE] text-[#1E40AF]' : 'bg-[#E7F0FD] text-slate-600'
                            }`}
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform ${active ? 'rotate-180' : ''}`} />
                          </span>
                        </button>
                        {active && (
                          <div className="border-t border-[#172430]/10 bg-[#EBF3FE]/75 px-5 pb-4 pt-3">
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
        </div>
      </section>
    </>
  )
}
