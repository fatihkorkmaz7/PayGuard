import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Landmark } from 'lucide-react'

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
    <div className="min-h-screen bg-ink-950 text-white lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden px-12 py-10 lg:flex lg:flex-col">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(184,97,58,0.35),_transparent_42%),linear-gradient(160deg,_#172430,_#101820_55%,_#1f5648)]" />
        <div className="absolute inset-y-0 right-0 w-px bg-white/10" />
        <div className="relative flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-ink-950">
              <Landmark className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl">PayGuard</span>
          </Link>
          <span className="text-xs uppercase tracking-[0.18em] text-white/60">Kurumsal cüzdan</span>
        </div>
        <div className="relative mt-auto max-w-md pb-8">
          <p className="font-display text-5xl leading-tight">Bayi bakiyesi, tek defterde.</p>
          <p className="mt-5 text-base leading-relaxed text-white/75">
            Çok kiracılı izolasyon, idempotent yükleme, maker-checker onayı ve gün sonu mutabakatı aynı panelde.
          </p>
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-sm">
            <div>
              <dt className="text-white/50">Kiracı</dt>
              <dd className="mt-1 font-semibold">MEGA</dd>
            </div>
            <div>
              <dt className="text-white/50">Para birimi</dt>
              <dd className="mt-1 font-semibold">TRY</dd>
            </div>
            <div>
              <dt className="text-white/50">Onay eşiği</dt>
              <dd className="mt-1 font-semibold">50.000 ₺</dd>
            </div>
          </dl>
        </div>
      </aside>
      <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink-950">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2 text-ink-900 lg:hidden">
            <Landmark className="h-5 w-5" />
            <span className="font-display text-2xl">PayGuard</span>
          </Link>
          <h1 className="font-display text-4xl text-ink-950">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
