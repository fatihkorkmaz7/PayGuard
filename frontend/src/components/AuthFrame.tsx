import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Landmark, Lock, ShieldCheck, Sparkles } from 'lucide-react'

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
    <div className="min-h-screen bg-ink-950 text-white lg:grid lg:grid-cols-[1.1fr_0.9fr]">
      {/* ══════════ LEFT BRAND HERO PANEL ══════════ */}
      <aside className="relative hidden overflow-hidden px-12 py-12 lg:flex lg:flex-col justify-between">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(184,97,58,0.3),transparent_45%),linear-gradient(155deg,#0C1118_0%,#172430_50%,#163F35_100%)]" />
        <div className="absolute inset-y-0 right-0 w-px bg-white/10" />

        {/* Decorative Grid Lines */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Brand Header */}
        <div className="relative flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-elevated">
              <Landmark className="h-6 w-6" />
            </span>
            <div>
              <span className="font-display text-2xl font-bold tracking-tight text-white">PayGuard</span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-copper-400">Enterprise B2B</span>
            </div>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-400" />
            Güvenli Oturum
          </span>
        </div>

        {/* Hero Narrative */}
        <div className="relative my-auto max-w-lg py-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-copper-500/15 border border-copper-400/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-copper-300 mb-4">
            <Sparkles className="h-3 w-3 text-copper-400" /> Finansal Güvenlik Standardı
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.15] text-white">
            Bayi sermayesi, çift onaylı defterde.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/75">
            Çok kiracılı izolasyon, idempotent yükleme, Maker-Checker onayı ve gün sonu mutabakatı aynı güvenli çalışma alanında.
          </p>

          <div className="mt-8 space-y-3 text-sm text-white/80">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-brand-400 shrink-0" />
              <span>5 hatalı denemede 15 dakika otonom hesap kilitleme</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-brand-400 shrink-0" />
              <span>Role-Based Access Control (RBAC) ile katı yetki ayrımı</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-brand-400 shrink-0" />
              <span>Kriptografik SHA-256 mühürlü denetim izi</span>
            </div>
          </div>
        </div>

        {/* Footer Metrics */}
        <div className="relative border-t border-white/10 pt-6">
          <dl className="grid grid-cols-3 gap-4 text-xs">
            <div>
              <dt className="text-white/40 uppercase tracking-wider text-[10px]">Demo Şirket</dt>
              <dd className="mt-1 font-semibold text-white text-sm">MEGA</dd>
            </div>
            <div>
              <dt className="text-white/40 uppercase tracking-wider text-[10px]">Para Birimi</dt>
              <dd className="mt-1 font-semibold text-white text-sm">TRY (₺)</dd>
            </div>
            <div>
              <dt className="text-white/40 uppercase tracking-wider text-[10px]">Maker-Checker</dt>
              <dd className="mt-1 font-semibold text-copper-400 text-sm">50.000 ₺</dd>
            </div>
          </dl>
        </div>
      </aside>

      {/* ══════════ RIGHT FORM PANEL ══════════ */}
      <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-12 text-ink-950 sm:px-10">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <Link to="/" className="mb-8 flex items-center gap-2.5 text-ink-950 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-950 text-white">
              <Landmark className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl font-bold">PayGuard</span>
          </Link>

          {/* Heading */}
          <div className="mb-6">
            <span className="text-xs font-semibold uppercase tracking-widest text-copper-600">Güvenli Giriş</span>
            <h1 className="mt-1 font-display text-3xl font-bold text-ink-950 sm:text-4xl">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>
          </div>

          {/* Form Content */}
          <div className="panel p-6 sm:p-7 shadow-card">
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
