import { useState, useEffect, createContext, useContext } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowLeftRight,
  Bell,
  Building2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  KeyRound,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Palette,
  Check,
  RotateCcw,
  Search,
  ChevronDown,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

/* ─── Sidebar Context ────────────────────────────────────────── */
const SidebarContext = createContext({ collapsed: false, toggle: () => {} })
export const useSidebar = () => useContext(SidebarContext)

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: 'Süper Yönetici',
  HQ_ADMIN: 'Merkez Yönetici',
  RISK_ADMIN: 'Risk Yöneticisi',
  AUDITOR: 'Baş Denetçi',
  DEALER_MANAGER: 'Bayi Müdürü',
  DEALER_OPERATOR: 'Bayi Operatörü',
}

const roleBadgeColors: Record<string, string> = {
  SUPER_ADMIN: 'bg-copper-500/15 text-copper-600',
  HQ_ADMIN: 'bg-brand-50 text-brand-700',
  RISK_ADMIN: 'bg-amber-50 text-amber-700',
  AUDITOR: 'bg-sky-50 text-sky-700',
  DEALER_MANAGER: 'bg-emerald-50 text-emerald-700',
  DEALER_OPERATOR: 'bg-slate-100 text-slate-600',
}

type NavGroup = {
  label: string
  items: { to: string; label: string; icon: typeof LayoutDashboard; roles: string[]; badge?: number }[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Ana Menü',
    items: [
      { to: '/dashboard', label: 'Özet', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
      { to: '/dealers', label: 'Bayiler', icon: Building2, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
    ],
  },
  {
    label: 'İşlemler',
    items: [
      { to: '/transfers/new', label: 'Transfer', icon: ArrowLeftRight, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
      { to: '/transfers/approvals', label: 'Onay Masası', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR'], badge: 2 },
      { to: '/payments/top-up', label: 'Bakiye Yükle', icon: CreditCard, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
    ],
  },
  {
    label: 'Yönetim',
    items: [
      { to: '/risk-rules', label: 'Risk Kuralları', icon: ShieldAlert, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN'] },
      { to: '/reports', label: 'Raporlar', icon: FileText, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR'] },
    ],
  },
]

const pageTitles: Record<string, string> = {
  '/dashboard': 'Günlük Özet & Konsolide Defter',
  '/dealers': 'Bayiler & Cüzdan Yönetimi',
  '/transfers/new': 'B2B Bakiye Transferi',
  '/transfers/approvals': 'Maker-Checker Onay Masası',
  '/payments/top-up': 'Sanal POS / Bakiye Yükleme',
  '/risk-rules': 'Risk Kuralları & Hız Limitleri',
  '/reports': 'Raporlar, Mutabakat & Denetim İzi',
}

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [accountView, setAccountView] = useState<'menu' | 'appearance'>('menu')
  const [appearance, setAppearance] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pg_appearance') || '{}') as { background?: string; surface?: string; intensity?: string }
    } catch {
      return {}
    }
  })
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('pg_sidebar') === 'collapsed'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('pg_sidebar', collapsed ? 'collapsed' : 'expanded')
    } catch {}
  }, [collapsed])

  useEffect(() => {
    setMobileOpen(false)
    setAccountOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!accountOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest('[data-account-menu]')) setAccountOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [accountOpen])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.pgBackground = appearance.background || 'default'
    root.dataset.pgSurface = appearance.surface || 'cream'
    root.dataset.pgIntensity = appearance.intensity || 'soft'
    try {
      localStorage.setItem('pg_appearance', JSON.stringify(appearance))
    } catch {}
  }, [appearance])

  const toggle = () => setCollapsed((c) => !c)
  const signOut = () => {
    logout()
    navigate('/login')
  }

  const filteredGroups = navGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => !user || item.roles.includes(user.role)),
    }))
    .filter((g) => g.items.length > 0)

  const pageTitle = pageTitles[location.pathname] || 'PayGuard Finans Masası'

  return (
    <SidebarContext.Provider value={{ collapsed, toggle }}>
      <div className="pg-workspace min-h-screen text-ink-800">
        <div className="flex min-h-screen">

          {/* ══════════ COLLAPSIBLE SIDEBAR ══════════ */}
          <aside
            className={`
              fixed inset-y-0 z-40 flex flex-col border-r border-slate-200/80 bg-white text-slate-600
              transition-all duration-300 ease-smooth shadow-elevated lg:shadow-none
              ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
              lg:static lg:translate-x-0
              ${collapsed ? 'lg:w-20' : 'lg:w-72'}
            `}
            style={{ width: mobileOpen ? '288px' : undefined }}
          >
            {/* Sidebar Header with Quick Collapse Button */}
            <div
              className={`flex items-center border-b border-slate-100 ${
                collapsed ? 'justify-center px-2 py-5' : 'justify-between px-5 py-5'
              }`}
            >
              {!collapsed ? (
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-white shadow-sm">
                      <Landmark className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="font-display text-xl font-bold tracking-tight text-slate-900 block truncate">
                        PayGuard
                      </span>
                      <p className="text-xs uppercase tracking-[0.08em] text-slate-500 font-semibold whitespace-nowrap">
                        B2B Finans Paneli
                      </p>
                    </div>
                  </div>
                  {/* Desktop Quick Toggle */}
                  <button
                    onClick={toggle}
                    className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition"
                    title="Paneli Daralt (İkon Modu)"
                    aria-label="Paneli daralt"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={toggle}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-950 text-white shadow-sm hover:opacity-90 transition"
                  title="Paneli Genişlet"
                  aria-label="Paneli genişlet"
                >
                  <Landmark className="h-5 w-5" />
                </button>
              )}

              {/* Mobile Close Button */}
              <button
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 lg:hidden"
                onClick={() => setMobileOpen(false)}
                aria-label="Menüyü kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Nav Menu Items */}
            <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-4" aria-label="Ana menü">
              {filteredGroups.map((group) => (
                <div key={group.label} className="mb-5">
                  {!collapsed && (
                    <div className="mb-2 px-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                      {group.label}
                    </div>
                  )}
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          title={collapsed ? item.label : undefined}
                          className={({ isActive }) =>
                            `group relative flex items-center rounded-xl transition-all duration-150 ${
                              collapsed ? 'justify-center px-0 py-3' : 'gap-3 px-3 py-2.5'
                            } ${
                              isActive
                                ? 'bg-ink-950 text-white shadow-sm font-semibold'
                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && (
                                <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-copper-500" />
                              )}
                              <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                              {!collapsed && (
                                <>
                                  <span className="text-sm font-medium">{item.label}</span>
                                  {item.badge && item.badge > 0 && (
                                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-xs font-bold text-white">
                                      {item.badge}
                                    </span>
                                  )}
                                </>
                              )}
                              {collapsed && (
                                <span className="tooltip left-full ml-3 whitespace-nowrap">
                                  {item.label}
                                </span>
                              )}
                            </>
                          )}
                        </NavLink>
                      )
                    })}
                  </div>
                </div>
              ))}
            </nav>

          </aside>

          {/* Mobile Overlay Backdrop */}
          {mobileOpen && (
            <button
              className="fixed inset-0 z-30 bg-slate-950/30 backdrop-blur-sm lg:hidden"
              aria-label="Menüyü kapat"
              onClick={() => setMobileOpen(false)}
            />
          )}

          {/* ══════════ MAIN CONTENT & TOP NAVBAR ══════════ */}
          <div className="min-w-0 flex-1 flex flex-col">
            {/* Top Header Bar */}
            <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md lg:px-8">
              <div className="flex items-center gap-3">
                {/* Mobile Menu Button */}
                <button
                  className="rounded-xl p-2.5 text-ink-700 transition hover:bg-paper-alt lg:hidden"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Menüyü aç"
                >
                  <Menu className="h-5 w-5" />
                </button>

                {/* Desktop Toggle Button in Top Navbar */}
                <button
                  onClick={toggle}
                  className="hidden lg:flex items-center justify-center p-2 rounded-xl text-ink-700 hover:bg-paper-alt hover:text-ink-950 transition"
                  title={collapsed ? 'Sol Paneli Aç / Genişlet' : 'Sol Paneli Kapat / Daralt'}
                  aria-label="Sol paneli aç/kapat"
                >
                  {collapsed ? (
                    <PanelLeftOpen className="h-5 w-5 text-brand-700" />
                  ) : (
                    <PanelLeftClose className="h-5 w-5 text-slate-500" />
                  )}
                </button>

                <div className="hidden sm:block">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 block">
                    MegaGross Perakende A.Ş. · Çok Kiracılı Düğüm
                  </span>
                  <h2 className="text-base font-bold text-ink-950 leading-tight">{pageTitle}</h2>
                </div>
                  <span className="font-display text-xl text-slate-950 font-bold sm:hidden">PayGuard</span>
              </div>

              {/* Right Action Icons */}
              <div className="flex items-center gap-2">
                <button className="btn-icon" aria-label="Arama yap" title="Arama">
                  <Search className="h-[18px] w-[18px]" />
                </button>
                <button className="btn-icon relative" aria-label="Bildirimler" title="Bildirimler">
                  <Bell className="h-[18px] w-[18px]" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
                </button>
                <div className="relative ml-1 border-l border-slate-200 pl-2 sm:ml-2 sm:pl-3" data-account-menu>
                  <button
                    type="button"
                    onClick={() => setAccountOpen((open) => {
                      if (!open) setAccountView('menu')
                      return !open
                    })}
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                    aria-label="Hesap menüsünü aç"
                    className={`flex items-center gap-2 rounded-xl p-1.5 text-left transition hover:bg-slate-100 ${accountOpen ? 'bg-slate-100' : ''}`}
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-950 text-xs font-bold text-white shadow-sm">
                      {user?.email?.[0]?.toUpperCase() || 'U'}
                    </span>
                    <span className="hidden min-w-0 text-left sm:block">
                      <span className="block max-w-36 truncate text-xs font-semibold leading-tight text-slate-900">{user?.email?.split('@')[0]}</span>
                      <span className="mt-0.5 block text-xs text-slate-500">{user ? roleLabels[user.role] || user.role : 'Hesabım'}</span>
                    </span>
                    <ChevronDown className={`hidden h-3.5 w-3.5 text-slate-400 transition sm:block ${accountOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {accountOpen && (
                    <div role="menu" aria-label="Hesap yönetimi" className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-[min(21rem,calc(100vw-1rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_-20px_rgba(15,23,42,0.28)]">
                      {accountView === 'menu' ? <>
                      <div className="bg-slate-50/80 px-4 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-sm font-bold text-white">{user?.email?.[0]?.toUpperCase() || 'U'}</span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-950">{user?.email?.split('@')[0]}</p>
                            <p className="truncate text-xs text-slate-500">{user?.email}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <span className={`rounded-md px-2 py-1 text-xs font-semibold ${roleBadgeColors[user?.role || ''] || 'bg-slate-100 text-slate-600'}`}>{user ? roleLabels[user.role] || user.role : 'Yetkili'}</span>
                          <span className="rounded-md bg-white px-2 py-1 text-xs font-medium text-slate-500 ring-1 ring-slate-200">MEGA çalışma alanı</span>
                        </div>
                      </div>
                      <div className="p-2">
                        <button type="button" role="menuitem" onClick={() => setAccountView('appearance')} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><Palette className="h-4 w-4" /></span>
                          <span><span className="block text-xs font-semibold text-slate-800">Görünüm ve arka plan</span><span className="mt-0.5 block text-xs text-slate-500">Krem zemin, desen ve yoğunluk ayarları</span></span>
                        </button>
                        <button type="button" role="menuitem" onClick={() => { setAccountOpen(false); navigate('/reset-password') }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><KeyRound className="h-4 w-4" /></span>
                          <span><span className="block text-xs font-semibold text-slate-800">Parola ve güvenlik</span><span className="mt-0.5 block text-xs text-slate-500">Parolanızı değiştirin veya 2FA’yı yönetin</span></span>
                        </button>
                        <button type="button" role="menuitem" onClick={() => { setAccountOpen(false); navigate('/verify-2fa') }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><ShieldCheck className="h-4 w-4" /></span>
                          <span><span className="block text-xs font-semibold text-slate-800">İki adımlı doğrulama</span><span className="mt-0.5 block text-xs text-slate-500">Tek kullanımlık kod ile hesabı doğrulayın</span></span>
                        </button>
                      </div>
                      <div className="border-t border-slate-100 p-2">
                        <button type="button" role="menuitem" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-rose-700 transition hover:bg-rose-50">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50"><LogOut className="h-4 w-4" /></span>
                          <span><span className="block text-xs font-semibold">Güvenli çıkış</span><span className="mt-0.5 block text-xs text-rose-600/75">Bu cihazdaki oturumu kapatın</span></span>
                        </button>
                      </div>
                      </> : <div className="appearance-menu p-4">
                        <div className="mb-4 flex items-center justify-between">
                          <button type="button" onClick={() => setAccountView('menu')} className="text-xs font-semibold text-slate-500 hover:text-slate-900">← Hesap menüsü</button>
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Görünüm</span>
                        </div>
                        <section>
                          <h3 className="text-xs font-bold text-slate-800">Zemin deseni</h3>
                          <p className="mt-0.5 text-xs text-slate-500">EMS UI paketinden uyarlanan, krem tonlarına göre düzenlenmiş seçenekler.</p>
                          <div className="mt-2.5 grid grid-cols-3 gap-2">
                            {[
                              { id: 'default', label: 'Düz krem' },
                              { id: 'waves', label: 'Dalgalar' },
                              { id: 'contours', label: 'Konturlar' },
                              { id: 'hexagons', label: 'Altıgenler' },
                              { id: 'light', label: 'Işık' },
                            ].map((item) => {
                              const selected = (appearance.background || 'default') === item.id
                              return <button key={item.id} type="button" aria-pressed={selected} onClick={() => setAppearance((current) => ({ ...current, background: item.id }))} className={`appearance-swatch appearance-swatch-${item.id} ${selected ? 'is-selected' : ''}`}><span>{selected && <Check className="h-3 w-3" />}</span><small>{item.label}</small></button>
                            })}
                          </div>
                        </section>
                        <section className="mt-4 border-t border-slate-100 pt-3">
                          <h3 className="text-xs font-bold text-slate-800">Yüzey tonu</h3>
                          <div className="mt-2 flex gap-2">
                            {[
                              { id: 'cream', label: 'Krem' },
                              { id: 'oat', label: 'Yulaf' },
                              { id: 'sage', label: 'Adaçayı' },
                            ].map((item) => <button key={item.id} type="button" aria-pressed={(appearance.surface || 'cream') === item.id} onClick={() => setAppearance((current) => ({ ...current, surface: item.id }))} className={`appearance-tone tone-${item.id}`}><span />{item.label}</button>)}
                          </div>
                        </section>
                        <section className="mt-4 border-t border-slate-100 pt-3">
                          <h3 className="text-xs font-bold text-slate-800">Desen belirginliği</h3>
                          <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                            {[
                              { id: 'subtle', label: 'Hafif' },
                              { id: 'soft', label: 'Dengeli' },
                              { id: 'clear', label: 'Belirgin' },
                            ].map((item) => <button key={item.id} type="button" aria-pressed={(appearance.intensity || 'soft') === item.id} onClick={() => setAppearance((current) => ({ ...current, intensity: item.id }))} className="appearance-intensity">{item.label}</button>)}
                          </div>
                        </section>
                        <button type="button" onClick={() => setAppearance({})} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"><RotateCcw className="h-3 w-3" /> Varsayılana dön</button>
                      </div>}
                    </div>
                  )}
                </div>
              </div>
            </header>

            {/* Page Main Content */}
            <main className="animate-fade-in-up px-4 py-6 sm:px-6 lg:px-8 lg:py-8 flex-1">
              <div className="mx-auto w-full max-w-[1360px]">
                <Outlet />
              </div>
            </main>
          </div>
        </div>
      </div>
    </SidebarContext.Provider>
  )
}
