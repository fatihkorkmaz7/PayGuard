import { useState } from 'react'
import {
  ArrowUpDown,
  ChartNoAxesCombined,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  Wallet,
} from 'lucide-react'
import { CheckList, Eyebrow, PageHero } from '../components/PublicUi'

const MODULES = [
  {
    id: 'wallets',
    icon: Wallet,
    tag: '01 · ÇOK KİRACILI CÜZDAN VE HARİTA',
    title: 'Bayi Cüzdanları & Harita',
    image: '/showcase/dealers.png',
    imageCaption: '50+ şube cüzdanının kullanılabilir ve bloke bakiyelerinin merkezi izlenmesi',
    summary:
      'Her ana şirket kendi izole çalışma alanında çalışır. Bayilerin kullanılabilir ve bloke bakiyeleri, aktif/dondurulmuş durumları ve şehir dağılımı tek ekrandan yönetilir.',
    features: [
      'JWT tabanlı company_id ile şirketler arası %100 veri izolasyonu',
      '25+ şehirde 50 bağlı şubeyi canlı Türkiye haritası üzerinde izleme',
      'Tek tıkla şube dondurma, yeni bayi açma ve 3D Secure bakiye yükleme',
      'Toplu Dağıtım (Batch Top-Up) ile seçili aktif şubelere atomik bütçe aktarımı',
    ],
    spec: {
      badge: 'Canlı İzleme',
      title: 'Cüzdan Kapsamı',
      items: [
        { label: 'Kiracı İzolasyonu', val: 'JWT company_id' },
        { label: 'Bakiye Ayrımı', val: 'Kullanılabilir + Bloke' },
        { label: 'Bütçe Dağıtımı', val: 'Tekil & Toplu (Atomik)' },
        { label: 'Harita Görünümü', val: '25+ Şehir / 50+ Şube' },
      ],
    },
  },
  {
    id: 'transfer',
    icon: ArrowUpDown,
    tag: '02 · WHITELIST VE ÖN KONTROL',
    title: 'Kontrollü B2B Transfer',
    image: '/showcase/transfer.png',
    imageCaption: 'Yalnızca izinli alıcılara (Whitelist) canlı ön kontrollü transfer kokpiti',
    summary:
      'Serbest IBAN riskini ortadan kaldırır. Bayiler yalnızca merkezin önceden onayladığı İzinli Alıcı (Whitelist) hesaplarına canlı bakiye ve limit denetimiyle transfer başlatır.',
    features: [
      'Merkez tarafından yönetilen zorunlu İzinli Alıcı (Whitelist) havuzu',
      'Tutar yazıldığı anda canlı bakiye, limit ve onay rotası ön kontrolü',
      'Eşzamanlı bakiye kilidi ile %0 çifte çekim ve eksi bakiye',
      'Mükerrer işlem koruması ile aynı talebin tekrar işlenmesini engelleme',
    ],
    spec: {
      badge: 'Atomik Motor',
      title: 'Transfer Güvencesi',
      items: [
        { label: 'Alıcı Kısıtı', val: 'Zorunlu Whitelist' },
        { label: 'Eşzamanlılık', val: 'Sıralı Bakiye Kilidi' },
        { label: 'Mükerrer Koruma', val: 'Tekil İşlem Anahtarı' },
        { label: 'Eksi Bakiye', val: '%0 Garanti' },
      ],
    },
  },
  {
    id: 'approvals',
    icon: ClipboardCheck,
    tag: '03 · GÖREVLER AYRILIĞI (İKİNCİ GÖZ)',
    title: 'Maker–Checker Onay Masası',
    image: '/showcase/approvals.png',
    imageCaption: '50.000 ₺ eşiği üzerindeki transferlerin ikinci yetkili onay akışı',
    summary:
      'Belirlenen eşiği aşan transferler otomatik bloke edilerek Onay Masasına düşer. Görevler Ayrılığı ilkesi gereği işlemi başlatan kişi kendi talebini onaylayamaz.',
    features: [
      '50.000 ₺ üzeri tutarlarda otomatik bloke (reserved) ve onay kuyruğu',
      'Servis katmanında zorunlu initiated_by != approved_by denetimi',
      'Onay bekleyen ve sonuçlanan tüm kararların ayrı sekmelerde takibi',
      'Gerekçeli reddetme ve bloke tutarın göndericiye anında iadesi',
    ],
    spec: {
      badge: 'Çift Kontrol',
      title: 'Onay Politikası',
      items: [
        { label: 'Varsayılan Eşik', val: '50.000 ₺ (Ayarlanabilir)' },
        { label: 'Kural', val: 'Maker ≠ Checker' },
        { label: 'Reddetme', val: 'Anında Bloke İadesi' },
        { label: 'İzlenebilirlik', val: 'Karar + Gerekçe Kaydı' },
      ],
    },
  },
  {
    id: 'risk',
    icon: Gauge,
    tag: '04 · GERÇEK ZAMANLI RİSK VE FRAUD',
    title: 'Risk ve Hız (Velocity) Kuralları',
    image: '/showcase/risk-rules.png',
    imageCaption: 'Tekil/günlük limitler, 10 dk/5 işlem hızı ve otomatik dondurma kuralları',
    summary:
      'Kural tabanlı risk motoru her transferden önce senkron çalışır. Tekil/günlük tavanlar, son 10 dakikadaki işlem sıklığı ve otomatik dondurma eşikleri canlı güncellenir.',
    features: [
      'Tek işlem tavanı ve günlük toplam transfer limiti denetimi',
      'Son 10 dakikada maksimum 5 işlem (Velocity) sıklık koruması',
      'Ardışık 3 risk ihlalinde otomatik cüzdan dondurma (Auto-Freeze)',
      'Droplist menüleriyle 0 saniye kesintisiz canlı kural güncelleme',
    ],
    spec: {
      badge: 'Senkron Motor',
      title: 'Aktif Kalkanlar',
      items: [
        { label: 'Hız Kuralı', val: '10 dk / 5 İşlem' },
        { label: 'Auto-Freeze', val: '3 Ardışık İhlal' },
        { label: 'Güncelleme', val: '0 sn Kesinti (Canlı)' },
        { label: 'Çalışma Anı', val: 'Transfer Öncesi Senkron' },
      ],
    },
  },
  {
    id: 'reports',
    icon: ChartNoAxesCombined,
    tag: '05 · MUHASEBE DEFTERİ VE MUTABAKAT',
    title: 'Raporlar, Ters Kayıt & Mutabakat',
    image: '/showcase/reports.png',
    imageCaption: 'Dijital dekont, Ters Kayıt (Reversal) ve %0 sapmalı gün sonu mutabakatı',
    summary:
      'Tüm finansal hareketler yalnızca eklenebilir (Append-Only) deftere yazılır. Hatalı işlemler silinmeden Ters Kayıt ile dengelenir ve tek tıkla %0 sapmalı mutabakat alınır.',
    features: [
      'Kayıt silmeden Ters Kayıt (Reversal) ile muhasebe dengeleme',
      '50 şubede kullanılabilir + bloke bakiye ile %0 sapma mutabakatı',
      'Tek tıkla dijital dekont üretimi ve Türkçe uyumlu CSV dışa aktarma',
      'SHA-256 hash zinciri doğrulaması ile kırılmaz denetim izi',
    ],
    spec: {
      badge: '%0 Sapma',
      title: 'Denetim Çıktıları',
      items: [
        { label: 'Defter Yapısı', val: 'Append-Only (Silinemez)' },
        { label: 'Düzeltme', val: 'Ters Kayıt (Reversal)' },
        { label: 'Bütünlük', val: 'SHA-256 Hash Zinciri' },
        { label: 'Dışa Aktarım', val: 'Dijital Dekont + CSV' },
      ],
    },
  },
] as const

export default function PlatformPage() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const active = MODULES[selectedIndex]

  return (
    <>
      <PageHero
        eyebrow="PLATFORM VE MODÜLLER"
        title="Bayi finans akışlarının tamamı, ortak bir kontrol düzleminde."
        desc="PayGuard; merkez finans ekiplerine bakiye görünürlüğü, harita takibi ve risk yönetimi; bayi ekiplerine ise kendi yetki sınırları içinde hızlı ve güvenli ödeme deneyimi sunar."
        stats={[
          { value: '5 Modül', label: 'Birbirine bağlı finans akışı' },
          { value: '50+ Şube', label: 'Çok kiracılı canlı takip' },
          { value: '%0 Sapma', label: 'SHA-256 ve gün sonu mutabakatı' },
        ]}
      />

      {/* İnteraktif Modül İnceleme (MÜDEK moduller/page.tsx yapısında) */}
      <section className="border-b border-[#172430]/10 bg-[linear-gradient(180deg,#EDF4FF_0%,#E7F0FD_100%)] py-14 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[290px_1fr] lg:items-start">
            {/* Sol Modül Seçici */}
            <aside className="space-y-2 lg:sticky lg:top-24">
              <p className="mb-3 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E40AF]">
                Modül Seçin
              </p>
              {MODULES.map((mod, idx) => {
                const Icon = mod.icon
                const isSelected = idx === selectedIndex
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition ${
                      isSelected
                        ? 'border-[#172430] bg-[#172430] text-white shadow-sm'
                        : 'border-slate-200/90 bg-slate-50/70 text-slate-900 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-white/15 text-white'
                          : 'border border-[#172430]/15 bg-[#DCEBFE] text-[#1E40AF]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-sm font-semibold">
                        {mod.title}
                      </strong>
                      <span
                        className={`block truncate text-[11px] ${
                          isSelected ? 'text-[#BAE6FD]' : 'text-slate-500'
                        }`}
                      >
                        {mod.spec.badge}
                      </span>
                    </span>
                  </button>
                )
              })}
            </aside>

            {/* Sağ Detay Paneli */}
            <div className="overflow-hidden rounded-3xl border border-[#172430]/15 bg-[#F4F8FF]/80 shadow-[0_12px_36px_-16px_rgba(12,17,24,0.12)] backdrop-blur-md">
              <div className="border-b border-[#172430]/12 bg-[#E2EDFD]/70 p-6 lg:p-8">
                <Eyebrow>{active.tag}</Eyebrow>
                <h2 className="mt-3 font-display text-2xl font-medium tracking-[-0.02em] text-slate-950 sm:text-3xl">
                  {active.title}
                </h2>
                <p className="mt-2.5 text-[15px] leading-7 text-slate-600">{active.summary}</p>
              </div>

              <div className="p-6 lg:p-8">
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-sm">
                  <img
                    src={active.image}
                    alt={active.title}
                    className="h-auto w-full object-cover"
                  />
                  <div className="border-t border-slate-200/80 bg-white px-5 py-3 text-xs font-medium text-slate-500">
                    {active.imageCaption}
                  </div>
                </div>

                <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
                  <div>
                    <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.1em] text-slate-950">
                      Öne Çıkan Yetenekler
                    </h3>
                    <CheckList items={active.features} />
                  </div>

                  <div className="rounded-2xl border border-[#172430]/14 bg-[#E7F0FD]/75 p-5">
                    <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                      <strong className="text-sm font-semibold text-slate-950">
                        {active.spec.title}
                      </strong>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCEBFE] px-2.5 py-0.5 text-[11px] font-bold text-[#1E40AF]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {active.spec.badge}
                      </span>
                    </div>
                    <dl className="mt-3.5 space-y-3 text-sm">
                      {active.spec.items.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-3 border-b border-slate-200/70 pb-2.5 last:border-none last:pb-0"
                        >
                          <dt className="text-slate-500">{row.label}</dt>
                          <dd className="font-semibold text-slate-950">{row.val}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
