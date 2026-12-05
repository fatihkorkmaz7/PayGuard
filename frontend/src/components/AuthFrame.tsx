import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Landmark, LockKeyhole } from 'lucide-react'

const highlights = [
  'Çift kontrollü transfer onayı',
  'Rol tabanlı erişim yönetimi',
  'İzlenebilir finans hareketleri',
  'Güvenli oturum doğrulaması',
]

export default function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-white text-slate-900 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(500px,0.92fr)]">
      {/* Sol Aydınlık Kurumsal Panel */}
      <aside className="relative hidden min-h-screen overflow-hidden border-r border-[#e8e2da] bg-[radial-gradient(ellipse_at_12%_0%,rgba(47,107,88,0.12),transparent_48%),radial-gradient(ellipse_at_88%_92%,rgba(184,97,58,0.08),transparent_42%),linear-gradient(180deg,#fffdf9_0%,#f6f2ec_100%)] px-12 py-10 text-slate-900 lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(#0f172a 0.75px, transparent 0.75px)',
            backgroundSize: '24px 24px',
          }}
        />

        <Link to="/" className="relative flex w-fit items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink-950 text-white shadow-sm">
            <Landmark className="h-5 w-5" />
          </span>
          <span>
            <strong className="block font-display text-2xl font-semibold tracking-tight text-slate-950">PayGuard</strong>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Finans Operasyon Platformu
            </span>
          </span>
        </Link>

        <div className="relative max-w-xl py-8">
          <h2 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-slate-950 xl:text-[2.95rem]">
            Finansal operasyonlarınız, <span className="text-brand-700">kontrol altında.</span>
          </h2>

          <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
            Bayi bakiyeleri, çift kontrollü transfer onayları ve canlı risk kuralları tek, denetlenebilir kurumsal çalışma alanında.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {highlights.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white/90 px-4 py-3 text-sm font-medium text-slate-700 shadow-sm"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-700" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-sm">
            <div>
              <p className="font-display text-2xl font-semibold text-slate-950">50</p>
              <p className="mt-0.5 text-xs text-slate-500">Bağlı bayi cüzdanı</p>
            </div>
            <div className="border-l border-slate-200 pl-3">
              <p className="font-display text-2xl font-semibold text-brand-700">%0</p>
              <p className="mt-0.5 text-xs text-slate-500">Mutabakat sapması</p>
            </div>
            <div className="border-l border-slate-200 pl-3">
              <p className="font-display text-2xl font-semibold text-copper-600">SHA-256</p>
              <p className="mt-0.5 text-xs text-slate-500">Değiştirilemez iz</p>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-2.5 border-t border-slate-200/90 pt-5 text-xs text-slate-500">
          <LockKeyhole className="h-4 w-4 text-brand-700" />
          Oturumunuz çok kiracılı izolasyon ve şifreli bağlantı üzerinden korunur.
        </div>
      </aside>

      {/* Sağ Giriş Form Alanı */}
      <main className="flex min-h-screen items-center justify-center bg-white px-4 py-6 sm:px-8 lg:px-10">
        <div className="w-full max-w-[520px]">
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper/70 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-brand-300 hover:bg-white hover:text-ink-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Ana sayfaya dön
            </Link>

            <span className="hidden items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-800 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              Güvenli Erişim
            </span>

            <Link to="/" className="flex items-center gap-2 text-slate-950 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-950 text-white">
                <Landmark className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold">PayGuard</span>
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.18)] sm:p-7">
            <div className="mb-6 border-b border-line pb-5">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-950 sm:text-[30px]">
                {title}
              </h1>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">{subtitle}</p>
            </div>
            {children}
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            Yetkisiz erişim denemeleri değiştirilemez güvenlik kayıtlarına alınır.
          </p>
        </div>
      </main>
    </div>
  )
}
