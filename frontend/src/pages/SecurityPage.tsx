import {
  CheckCircle2,
  Database,
  Fingerprint,
  KeyRound,
  Lock,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { CheckList, Eyebrow, PageHero } from '../components/PublicUi'

const PILLARS = [
  {
    icon: Lock,
    label: '01 · VERİ İZOLASYONU',
    title: 'Çok Kiracılı Veri İzolasyonu (Multi-Tenant)',
    text: 'Her kurumsal şirketin verisi JWT oturumundan okunan company_id ile sunucu tarafında zorunlu filtrelenir; şirketler arası veri erişimi %0 (403 Forbidden) olarak engellenir.',
  },
  {
    icon: Database,
    label: '02 · ATOMİK BAKİYE',
    title: 'Atomik Bakiye Koruması ve %0 Eksi Bakiye',
    text: 'Eşzamanlı tüm transferlerde cüzdan bakiyeleri kontrollü işlem kilidiyle (FOR UPDATE) sırayla işlenir; çifte harcama, kilitlenme ve eksi bakiye kesin olarak engellenir.',
  },
  {
    icon: Scale,
    label: '03 · GÖREVLER AYRILIĞI',
    title: 'Görevler Ayrılığı (Maker–Checker)',
    text: '50.000 ₺ üzeri transferler otomatik bloke edilerek Onay Masasına düşer. Servis katmanındaki initiated_by != approved_by kuralıyla başlatan kişi kendi işlemini onaylayamaz.',
  },
  {
    icon: ShieldAlert,
    label: '04 · SENKRON RİSK MOTORU',
    title: 'Gerçek Zamanlı Risk & Fraud Motoru',
    text: 'Tekil/günlük limitler, son 10 dakikada maksimum 5 işlem (Velocity) kuralı ve 3 ardışık ihlalde otomatik cüzdan dondurma (Auto-Freeze) para çıkmadan önce senkron çalışır.',
  },
  {
    icon: Fingerprint,
    label: '05 · KRİPTOGRAFİK İZ',
    title: 'Append-Only Defter & SHA-256 Zinciri',
    text: 'Geçmiş muhasebe hareketleri ve denetim kayıtları asla silinmez; hatalı işlemler Ters Kayıt (Reversal) ile düzeltilir ve tüm denetim kayıtları SHA-256 hash zinciriyle doğrulanır.',
  },
  {
    icon: KeyRound,
    label: '06 · OTURUM VE IDEMPOTENCY',
    title: 'Kimlik Doğrulama, 2FA & Idempotency',
    text: 'Parolalar bcrypt ile saklanır, 5 hatalı girişte hesap kilitlenir ve isteğe bağlı 2FA desteklenir. Her finansal istek X-Idempotency-Key ile mükerrer çekime karşı korunur.',
  },
] as const

const TRANSFER_CHECKLIST = [
  'Alıcı cüzdanın şirketin İzinli Alıcı (Whitelist) listesinde aktif olduğunu doğrulayın',
  '50.000 ₺ üzeri işlemlerde ikinci yetkili (Checker) onay sürecini planlayın',
  'Hatalı işlemlerde kayıt silmek yerine Ters Kayıt (Reversal) akışını kullanın',
  'Gün sonunda SHA-256 hash zincirini ve %0 sapma mutabakatını çalıştırın',
] as const

export default function SecurityPage() {
  return (
    <>
      <PageHero
        eyebrow="GÜVENLİK VE ERİŞİM"
        title="Güvenlik sonradan eklenen bir yama değil, mimarinin çekirdeğidir."
        desc="PayGuard; çok kiracılı veri izolasyonu, Maker–Checker görevler ayrılığı, gerçek zamanlı risk motoru ve SHA-256 denetim zinciriyle tasarımdan itibaren güvenli geliştirilmiştir."
        stats={[
          { value: '2FA & JWT', label: 'Rol ve şirket bazlı erişim' },
          { value: 'Maker ≠ Checker', label: 'Çift kontrollü onay ilkesi' },
          { value: 'SHA-256', label: 'Kırılmaz denetim hash zinciri' },
        ]}
      />

      {/* Kurumsal Erişim Kuralı + Görsel Kart (MÜDEK guvenlik/page.tsx yapısında) */}
      <section className="border-b border-[#172430]/10 bg-[linear-gradient(180deg,#EDF4FF_0%,#E7F0FD_100%)] py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="flex flex-col justify-between rounded-3xl border border-[#172430]/15 bg-[#F4F8FF]/75 p-7 shadow-sm backdrop-blur-md lg:p-9">
              <div>
                <div className="flex items-start gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#172430] text-white shadow-sm">
                    <ShieldCheck className="h-7 w-7" />
                  </span>
                  <div>
                    <Eyebrow>KURUMSAL ERİŞİM KURALI</Eyebrow>
                    <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.02em] text-slate-950 sm:text-3xl">
                      Doğru kişi, tanımlı yetki sınırı.
                    </h2>
                  </div>
                </div>
                <p className="mt-5 text-[15px] leading-7 text-slate-600">
                  Portala giriş yalnızca şirket yönetimi tarafından yetkilendirilmiş kurumsal
                  hesaplarla gerçekleşir. Dışarıdan açık kayıt bulunmaz; her transfer, onay
                  ve kural değişikliği sorumlu kullanıcı kimliğiyle denetim defterine mühürlenir.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#172430]/15 bg-[#DCEBFE] px-3.5 py-1.5 text-xs font-semibold text-[#172430]">
                  <CheckCircle2 className="h-4 w-4 text-[#1E40AF]" />
                  Zorunlu İzinli Alıcı (Whitelist)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#172430]/15 bg-[#DCEBFE] px-3.5 py-1.5 text-xs font-semibold text-[#172430]">
                  <CheckCircle2 className="h-4 w-4 text-[#1E40AF]" />
                  Şifreli Oturum ve SHA-256 Denetim İzi
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#172430]/15 bg-[#F4F8FF]/80 shadow-[0_12px_36px_-16px_rgba(12,17,24,0.12)] backdrop-blur-md">
              <img
                src="/showcase/risk-rules.png"
                alt="PayGuard canlı risk kuralları ve otomatik dondurma politikaları ekranı"
                className="h-auto w-full object-cover"
              />
              <div className="border-t border-[#172430]/12 bg-[#EBF3FE]/90 p-5">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#1E40AF]">
                  GERÇEK ZAMANLI RİSK KALKANI
                </span>
                <strong className="mt-1 block text-base font-semibold text-slate-950">
                  Denetlenebilir ve korunan finansal işlem kütüğü
                </strong>
                <p className="mt-1 text-sm text-slate-600">
                  Limit, Velocity ve Auto-Freeze kuralları her transferden önce senkron çalışır.
                </p>
              </div>
            </div>
          </div>

          {/* 6 Temel Güvenlik Sütunu */}
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map(({ icon: Icon, label, title, text }) => (
              <article
                key={title}
                className="rounded-2xl border border-[#172430]/14 bg-[#F4F8FF]/75 p-6 shadow-sm backdrop-blur-md transition hover:border-[#172430]/35 hover:bg-[#F4F8FF] hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#172430]/15 bg-[#DCEBFE] text-[#1E40AF]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#1E40AF]">
                    {label}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Alt Rehberlik ve Kontrol Listesi */}
      <section
        className="bg-[#EDF4FF] bg-cover bg-center py-16 lg:py-20"
        style={{ backgroundImage: "url('/backgrounds/public-backdrop.svg')" }}
      >
        <div className="mx-auto grid max-w-[1280px] gap-8 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:px-10">
          <div>
            <Eyebrow>OPERASYONEL UYUMLULUK VE DENETİM</Eyebrow>
            <h2 className="mt-3.5 font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-ink-950 sm:text-3xl">
              Finansal veriyi ve bakiye bütünlüğünü özenle koruyun.
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-slate-600">
              Merkez finans ekibiniz ve bayi yöneticileriniz için tanımlanan erişim sınırları,
              yetkisiz para çıkışını engellerken iç denetim süreçlerini de tek tıkla
              doğrulanabilir hale getirir.
            </p>
          </div>

          <aside className="rounded-2xl border border-[#172430]/15 bg-[#F4F8FF]/80 p-6 shadow-sm backdrop-blur-md lg:p-7">
            <h3 className="mb-4 text-base font-semibold text-ink-950">
              Operasyon öncesi güvenlik kontrol listesi
            </h3>
            <CheckList items={TRANSFER_CHECKLIST} />
          </aside>
        </div>
      </section>
    </>
  )
}
