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
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldAlert,
  ShieldCheck,
  User,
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
  }, [location.pathname])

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
      <div className="min-h-screen bg-paper text-ink-800">
        <div className="flex min-h-screen">

          {/* ══════════ COLLAPSIBLE SIDEBAR ══════════ */}
          <aside
            className={`
              fixed inset-y-0 z-40 flex flex-col bg-ink-950 text-slate-300
              transition-all duration-300 ease-smooth shadow-elevated lg:shadow-none
              ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
              lg:static lg:translate-x-0
              ${collapsed ? 'lg:w-20' : 'lg:w-72'}
            `}
            style={{ width: mobileOpen ? '288px' : undefined }}
          >
            {/* Sidebar Header with Quick Collapse Button */}
            <div
              className={`flex items-center border-b border-white/[0.06] ${
                collapsed ? 'justify-center px-2 py-5' : 'justify-between px-5 py-5'
              }`}
            >
              {!collapsed ? (
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white shadow-inner-glow">
                      <Landmark className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="font-display text-xl font-bold tracking-tight text-white block truncate">
                        PayGuard
                      </span>
                      <p className="text-[10px] uppercase tracking-widest text-copper-400 font-semibold truncate">
                        B2B Kurumsal Cüzdan
                      </p>
                    </div>
                  </div>
                  {/* Desktop Quick Toggle */}
                  <button
                    onClick={toggle}
                    className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-white/40 hover:bg-white/[0.08] hover:text-white transition"
                    title="Paneli Daralt (İkon Modu)"
                    aria-label="Paneli daralt"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={toggle}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white shadow-inner-glow hover:opacity-90 transition"
                  title="Paneli Genişlet"
                  aria-label="Paneli genişlet"
                >
                  <Landmark className="h-5 w-5" />
                </button>
              )}

              {/* Mobile Close Button */}
              <button
                className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/[0.06] hover:text-white lg:hidden"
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
                    <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/30">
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
                                ? 'bg-white/[0.1] text-white shadow-inner-glow font-semibold'
                                : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && (
                                <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-400" />
                              )}
                              <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-brand-300' : ''}`} />
                              {!collapsed && (
                                <>
                                  <span className="text-sm font-medium">{item.label}</span>
                                  {item.badge && item.badge > 0 && (
                                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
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

            {/* Sidebar Footer with Toggle & Signout */}
            <div className={`border-t border-white/[0.06] ${collapsed ? 'px-2 py-3' : 'px-4 py-4'}`}>
              {!collapsed ? (
                <>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-white font-bold text-xs">
                      {user?.email?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-white">{user?.email}</div>
                      <span
                        className={`inline-block mt-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                          roleBadgeColors[user?.role || ''] || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {user ? roleLabels[user.role] || user.role : 'Yetkili'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={signOut}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/[0.06] px-3 py-2 text-xs text-white/70 transition hover:bg-white/[0.1] hover:text-white"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Güvenli Çıkış
                    </button>
                    <button
                      onClick={toggle}
                      className="hidden lg:flex items-center justify-center rounded-xl bg-white/[0.06] px-2.5 py-2 text-white/50 transition hover:bg-white/[0.1] hover:text-white"
                      title="Paneli Daralt"
                      aria-label="Menüyü daralt"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <button
                    onClick={signOut}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-white/50 transition hover:bg-white/[0.1] hover:text-white"
                    title="Çıkış Yap"
                    aria-label="Çıkış yap"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                  <button
                    onClick={toggle}
                    className="hidden lg:flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-white/50 transition hover:bg-white/[0.1] hover:text-white"
                    title="Paneli Genişlet"
                    aria-label="Menüyü genişlet"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* Mobile Overlay Backdrop */}
          {mobileOpen && (
            <button
              className="fixed inset-0 z-30 bg-ink-950/60 backdrop-blur-sm lg:hidden"
              aria-label="Menüyü kapat"
              onClick={() => setMobileOpen(false)}
            />
          )}

          {/* ══════════ MAIN CONTENT & TOP NAVBAR ══════════ */}
          <div className="min-w-0 flex-1 flex flex-col">
            {/* Top Header Bar */}
            <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-paper/85 px-4 backdrop-blur-md lg:px-8">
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
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-copper-600 block">
                    MegaGross Perakende A.Ş. · Çok Kiracılı Düğüm
                  </span>
                  <h2 className="text-base font-bold text-ink-950 leading-tight">{pageTitle}</h2>
                </div>
                <span className="font-display text-xl text-ink-950 font-bold sm:hidden">PayGuard</span>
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
                <div className="ml-2 hidden sm:flex items-center gap-2 pl-3 border-l border-line">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-950 text-white text-xs font-bold">
                    {user?.email?.[0]?.toUpperCase() || 'U'}
                  </span>
                  <div className="text-left hidden md:block">
                    <span className="block text-xs font-semibold text-ink-950 leading-tight">
                      {user?.email?.split('@')[0]}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      {user ? roleLabels[user.role] || user.role : ''}
                    </span>
                  </div>
                </div>
              </div>
            </header>

            {/* Page Main Content */}
            <main className="animate-fade-in-up px-4 py-6 sm:px-6 lg:px-8 lg:py-8 flex-1">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </SidebarContext.Provider>
  )
}
