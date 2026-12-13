import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowRight, Landmark, Menu, X } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { LanguageToggle, useLanguage } from '../i18n/LanguageContext'

const links = [
  { to: '/', key: 'pub.overview', end: true },
  { to: '/platform', key: 'pub.platform' },
  { to: '/urun', key: 'pub.product' },
  { to: '/surec', key: 'pub.process' },
  { to: '/guvenlik', key: 'pub.security' },
  { to: '/sss', key: 'pub.faq' },
]

export default function PublicSiteLayout() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const [mobileMenu, setMobileMenu] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!mobileMenu) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenu(false)
        menuButtonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileMenu])

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#EDF4FF] text-slate-900">
      {/* Portal Ink-Navy & Ice-Blue Sticky Header */}
      <header className="sticky top-0 z-50 border-b border-[#172430]/12 bg-[#EDF4FF]/88 backdrop-blur-xl shadow-[0_6px_24px_-14px_rgba(12,17,24,0.18)]">
        <div className="h-[2.5px] w-full bg-gradient-to-r from-[#0C1118] via-[#1E3A5F] to-[#38BDF8]" />
        <div className="mx-auto flex min-h-[70px] max-w-[1280px] items-center justify-between gap-2 px-3.5 sm:min-h-[78px] sm:gap-4 sm:px-8 lg:px-10">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2.5 sm:gap-3"
            onClick={() => setMobileMenu(false)}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#172430] to-[#0C1118] text-[#EDF4FF] ring-1 ring-[#38BDF8]/35 shadow-[0_6px_16px_-4px_rgba(12,17,24,0.42)] sm:h-10 sm:w-10">
              <Landmark className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
            </span>
            <span className="min-w-0">
              <strong className="block truncate font-display text-[18px] font-semibold leading-tight tracking-tight text-[#0C1118] sm:text-[19px]">
                PayGuard
              </strong>
              <small className="mt-0.5 hidden text-[9px] font-bold uppercase tracking-[0.14em] text-[#3B526B] sm:block">
                {t('pub.brandTag')}
              </small>
            </span>
          </Link>

          <nav
            aria-label="Ana navigasyon"
            className="hidden items-center gap-1 rounded-full border border-[#172430]/12 bg-[#DCEBFE]/75 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] lg:flex"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
                    isActive
                      ? 'bg-[#172430] text-[#EDF4FF] shadow-[0_4px_12px_-4px_rgba(12,17,24,0.45)]'
                      : 'text-[#243444] hover:bg-[#CBE1FD]/85 hover:text-[#0C1118]'
                  }`
                }
              >
                {t(link.key)}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <LanguageToggle />
            <Link
              to={user ? '/dashboard' : '/login'}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#60A5FA]/70 bg-gradient-to-r from-[#3B82F6] to-[#0EA5E9] px-4.5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_18px_-4px_rgba(59,130,246,0.35)] transition hover:-translate-y-0.5 hover:from-[#2563EB] hover:to-[#0284C7]"
            >
              {user ? t('pub.workspace') : t('pub.portalLogin')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <LanguageToggle />
            <button
              ref={menuButtonRef}
              type="button"
            onClick={() => setMobileMenu((open) => !open)}
            aria-label={mobileMenu ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileMenu}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#172430]/15 bg-[#F2F7FF] text-[#172430] lg:hidden"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <nav
            aria-label="Mobil navigasyon"
            className="border-t border-[#172430]/12 bg-[#EDF4FF] px-5 pb-6 pt-2 lg:hidden"
          >
            <div className="mx-auto max-w-[1280px]">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => setMobileMenu(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between border-b border-[#172430]/10 py-3.5 text-sm font-semibold ${
                      isActive ? 'text-[#1E40AF]' : 'text-[#243444]'
                    }`
                  }
                >
                  {t(link.key)}
                  <ArrowRight className="h-4 w-4 opacity-50" />
                </NavLink>
              ))}
              <div className="mt-4 flex items-center justify-between gap-3">
                <LanguageToggle />
                <Link
                  to={user ? '/dashboard' : '/login'}
                  onClick={() => setMobileMenu(false)}
                  className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#0EA5E9] px-4 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(59,130,246,0.35)]"
                >
                  {user ? t('pub.workspace') : t('pub.portalLogin')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Sade ve Kullanışlı Portal Lacivert Footer */}
      <footer className="relative overflow-hidden border-t border-[#1E3A5F]/40 bg-[#0C1118] text-[#C5D4E6]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#38BDF8]/50 to-transparent" />
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-5 px-5 py-8 sm:px-8 lg:flex-row lg:items-center lg:px-10">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#172430] text-[#EDF4FF] ring-1 ring-[#38BDF8]/30">
              <Landmark className="h-4 w-4" />
            </span>
            <strong className="font-display text-base font-semibold text-[#EDF4FF]">
              PayGuard
            </strong>
          </Link>

          <nav aria-label="Alt navigasyon" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#A9BED6]">
            <Link to="/platform" className="transition hover:text-white">
              {t('pub.platform')}
            </Link>
            <Link to="/urun" className="transition hover:text-white">
              {t('pub.product')}
            </Link>
            <Link to="/surec" className="transition hover:text-white">
              {t('pub.process')}
            </Link>
            <Link to="/guvenlik" className="transition hover:text-white">
              {t('pub.security')}
            </Link>
            <Link to="/sss" className="transition hover:text-white">
              {t('pub.faq')}
            </Link>
            <Link to={user ? '/dashboard' : '/login'} className="font-semibold text-[#7DD3FC] transition hover:text-white">
              {user ? t('pub.workspace') : t('pub.portalLogin')}
            </Link>
          </nav>

          <span className="text-xs text-[#7890AB]">
            © {new Date().getFullYear()} PayGuard
          </span>
        </div>
      </footer>
    </div>
  )
}
