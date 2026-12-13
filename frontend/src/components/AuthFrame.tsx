import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Landmark, LockKeyhole } from 'lucide-react'
import { LanguageToggle, useLanguage } from '../i18n/LanguageContext'

const highlightKeys = ['auth.hl1', 'auth.hl2', 'auth.hl3', 'auth.hl4']

export default function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  const { t } = useLanguage()
  return (
    <div className="min-h-screen bg-[#EDF4FF] text-slate-900 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(500px,0.92fr)]">
      {/* Sol Portal Ink-Navy & Ice-Blue Kurumsal Panel */}
      <aside
        className="relative hidden min-h-screen overflow-hidden border-r border-[#172430]/12 bg-[#EDF4FF] bg-cover bg-center px-12 py-10 text-slate-900 lg:flex lg:flex-col lg:justify-between xl:px-16"
        style={{ backgroundImage: "url('/backgrounds/public-backdrop.svg')" }}
      >
        <Link to="/" className="relative flex w-fit items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#172430] to-[#0C1118] text-[#EDF4FF] ring-1 ring-[#38BDF8]/30 shadow-[0_6px_16px_-4px_rgba(12,17,24,0.4)]">
            <Landmark className="h-5 w-5" />
          </span>
          <span>
            <strong className="block font-display text-2xl font-semibold tracking-tight text-[#0C1118]">
              PayGuard<span className="font-normal text-[#1E40AF]"> Platform</span>
            </strong>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3B526B]">
              {t('auth.platformSub')}
            </span>
          </span>
        </Link>

        <div className="relative max-w-xl py-8">
          <h2 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-[#0C1118] xl:text-[2.95rem]">
            {t('auth.heroTitle1')} <span className="text-[#1E40AF]">{t('auth.heroTitle2')}</span>
          </h2>

          <p className="mt-4 max-w-lg text-base leading-7 text-[#334155]">
            {t('auth.heroDesc')}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {highlightKeys.map((key) => (
              <div
                key={key}
                className="flex items-center gap-2.5 rounded-xl border border-[#172430]/15 bg-[#F4F8FF]/85 px-4 py-3 text-sm font-medium text-[#172430] shadow-sm backdrop-blur-md"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>{t(key)}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-[#172430]/15 bg-[#F4F8FF]/85 p-4 shadow-sm backdrop-blur-md">
            <div>
              <p className="font-display text-2xl font-semibold text-[#0C1118]">50</p>
              <p className="mt-0.5 text-xs text-slate-500">{t('auth.statDealers')}</p>
            </div>
            <div className="border-l border-[#172430]/12 pl-3">
              <p className="font-display text-2xl font-semibold text-[#1E40AF]">%0</p>
              <p className="mt-0.5 text-xs text-slate-500">{t('auth.statReconcile')}</p>
            </div>
            <div className="border-l border-[#172430]/12 pl-3">
              <p className="font-display text-2xl font-semibold text-[#0284C7]">SHA-256</p>
              <p className="mt-0.5 text-xs text-slate-500">{t('auth.statAudit')}</p>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-2.5 border-t border-[#172430]/12 pt-5 text-xs leading-relaxed text-[#3B526B]">
          <LockKeyhole className="h-4 w-4 shrink-0 text-[#1E40AF]" />
          {t('auth.footerSecurity')}
        </div>
      </aside>

      {/* Sağ Giriş Form Alanı */}
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#E8F1FE_0%,#EDF4FF_100%)] px-4 py-6 sm:px-8 lg:px-10">
        <div className="w-full max-w-[520px]">
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-[#172430]/18 bg-[#DCEBFE]/85 px-3.5 py-2 text-xs font-semibold text-[#172430] transition hover:border-[#172430]/40 hover:bg-[#CBE1FD]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t('auth.backHome')}
            </Link>

            <div className="flex items-center gap-2">
              <LanguageToggle />
              <span className="hidden items-center gap-1.5 rounded-full border border-[#172430]/15 bg-[#DCEBFE]/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#172430] sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0284C7]" />
                {t('auth.secureAccess')}
              </span>
            </div>

            <Link to="/" className="flex items-center gap-2 text-[#0C1118] lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#172430] text-[#EDF4FF]">
                <Landmark className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold">PayGuard</span>
            </Link>
          </div>

          <div className="rounded-2xl border border-[#172430]/15 bg-[#F4F8FF]/90 p-6 shadow-[0_20px_54px_-24px_rgba(12,17,24,0.2)] backdrop-blur-md sm:p-7">
            <div className="mb-6 border-b border-[#172430]/12 pb-5">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0C1118] sm:text-[30px]">
                {title}
              </h1>
              <p className="mt-1.5 text-sm leading-6 text-[#334155]">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
