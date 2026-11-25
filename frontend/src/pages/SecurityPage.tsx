import { Fingerprint, KeyRound, LockKeyhole, Network, ScanEye, ShieldAlert, ShieldCheck } from 'lucide-react'

const controls = [
  { icon: Network, n: '01', title: 'Şirket bazlı veri kapsamı', text: 'Kimlik doğrulaması şirket kodu ve kullanıcı hesabıyla yapılır. İşlem uçları kullanıcının şirket ve bayi rolü bağlamında yetkilendirilir.' },
  { icon: KeyRound, n: '02', title: 'Rol tabanlı yetkilendirme', text: 'Merkez yönetici, risk yöneticisi, denetçi ve bayi rolleri farklı işlem kapsamlarına sahiptir. Arayüz seçenekleri ve API izinleri role göre çalışır.' },
  { icon: ShieldCheck, n: '03', title: 'İkinci yetkili kontrolü', text: 'Onay eşiğini aşan işlemler maker-checker akışına yönelir. İşlemi başlatan kullanıcı aynı talebi onaylayamaz.' },
  { icon: ShieldAlert, n: '04', title: 'Risk kuralı ve limitler', text: 'Tek işlem, günlük toplam ve işlem sıklığı kuralları risk kontrollerinin parçasıdır. Tanımlı ihlaller işlem akışında ele alınır.' },
  { icon: LockKeyhole, n: '05', title: 'Parola ve oturum güvenliği', text: 'Parolalar güvenli biçimde saklanır; hatalı oturum denemeleri sınırlandırılır. Kullanıcı 2FA akışını ve parola sıfırlamayı kullanabilir.' },
  { icon: Fingerprint, n: '06', title: 'İşlem izi ve defter', text: 'Finansal hareketler ledger kayıtlarıyla izlenir. Raporlama ve mutabakat ekranları bakiye hareketlerinin kontrolünü destekler.' },
]

export default function SecurityPage() {
  return (
    <>
      <section className="bg-[radial-gradient(ellipse_at_82%_4%,rgba(47,107,88,.12),transparent_34%),linear-gradient(180deg,#fffdf9,#faf8f5)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.35fr_.65fr] lg:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[.15em] text-brand-700">Güvenlik · Katmanlı kontrol</span>
              <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-[2.65rem]">
                Finansal güven, tek bir kontrole değil; birlikte çalışan katmanlara dayanır.
              </h1>
              <p className="mt-4 max-w-4xl text-base leading-7 text-slate-600 sm:text-lg">
                PayGuard kimlik, rol, işlem kuralı, onay ve kayıt katmanlarını finans akışının içine yerleştirir. Kritik işlemler görünür ve yetkili kontrolüne açık kalır.
              </p>
            </div>
            <div className="rounded-2xl border border-brand-200 bg-white/85 p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-800">
                  <ScanEye className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">Güvenlik yaklaşımı</p>
                  <p className="mt-0.5 text-xs text-slate-500">Kimlik → yetki → kontrol → kayıt</p>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-2">
                {['Kimlik', 'Yetki', 'Kontrol', 'İz'].map((item, i) => (
                  <div key={item} className="flex flex-1 flex-col items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${i === 3 ? 'bg-copper-500' : 'bg-brand-600'}`} />
                    <span className="text-xs font-semibold text-slate-600">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-9 w-full">
          <span className="text-xs font-bold uppercase tracking-[.15em] text-brand-700">Kontrol katmanları</span>
          <h2 className="mt-2 font-display text-3xl font-semibold text-slate-950 sm:text-4xl">İşlem yaşam döngüsüne gömülü koruma</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-600">
            Kullanıcı erişiminden defter kaydına kadar her kontrol kendi sorumluluğunu üstlenir.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {controls.map(({ icon: Icon, n, title, text }) => (
            <article key={n} className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-800">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs font-bold text-slate-400">{n}</span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:px-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[.15em] text-brand-700">Yüksek tutarlı işlem</span>
            <h2 className="mt-2 font-display text-3xl font-semibold text-slate-950">Talep ve onay farklı sorumluluklar.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Transfer risk eşiğini geçtiğinde tutar ayrılır. Yetkili kullanıcı talebi inceler ve onaylar veya reddeder; işlem sahibi kendi talebini onaylayamaz.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { n: '01', title: 'Talep', text: 'Kullanıcı transferi başlatır.' },
              { n: '02', title: 'Kontrol', text: 'Kural ve bakiye doğrulanır.' },
              { n: '03', title: 'Karar', text: 'Yetkili onaylar veya reddeder.' },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl bg-[#faf8f5] p-5">
                <span className="font-mono text-xs font-bold text-copper-600">{s.n}</span>
                <p className="mt-2.5 text-base font-bold text-slate-900">{s.title}</p>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
