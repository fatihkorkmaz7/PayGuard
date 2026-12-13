import { useState, useEffect, createContext, useContext, useRef, type CSSProperties } from 'react'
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
  Palette,
  Check,
  RotateCcw,
  Search,
  ChevronDown,
  ShieldAlert,
  ShieldCheck,
  Snowflake as SnowflakeIcon,
  X,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import api from '../api/client'
import { LanguageToggle, useLanguage } from '../i18n/LanguageContext'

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

function getPageContext(pathname: string, t: (k: string) => string): { section: string; title: string } {
  if (pathname.startsWith('/dashboard')) return { section: t('page.sec.overview'), title: t('page.title.dashboard') }
  if (pathname.startsWith('/company')) return { section: t('page.sec.network'), title: t('page.title.company') }
  if (/^\/dealers\/\d+/.test(pathname)) return { section: t('page.sec.network'), title: t('page.title.dealerDetail') }
  if (pathname.startsWith('/dealers')) return { section: t('page.sec.network'), title: t('page.title.dealers') }
  if (pathname.startsWith('/transfers/new')) return { section: t('page.sec.funds'), title: t('page.title.transfer') }
  if (pathname.startsWith('/transfers/approvals')) return { section: t('page.sec.funds'), title: t('page.title.approvals') }
  if (pathname.startsWith('/payments/top-up')) return { section: t('page.sec.funds'), title: t('page.title.topup') }
  if (pathname.startsWith('/risk-rules')) return { section: t('page.sec.security'), title: t('page.title.riskRules') }
  if (pathname.startsWith('/reports')) return { section: t('page.sec.audit'), title: t('page.title.reports') }
  if (pathname.startsWith('/account/security')) return { section: t('page.sec.account'), title: t('page.title.accountSecurity') }
  return { section: 'PayGuard', title: t('page.title.default') }
}

type NavGroup = {
  label: string
  items: { to: string; label: string; icon: typeof LayoutDashboard; roles: string[]; badge?: number }[]
}

const navGroups: NavGroup[] = [
  {
    label: 'nav.group.main',
    items: [
      { to: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
      { to: '/company', label: 'nav.company', icon: Landmark, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR'] },
      { to: '/dealers', label: 'nav.dealers', icon: Building2, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
    ],
  },
  {
    label: 'nav.group.ops',
    items: [
      { to: '/transfers/new', label: 'nav.transfer', icon: ArrowLeftRight, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
      { to: '/transfers/approvals', label: 'nav.approvals', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR', 'DEALER_MANAGER'] },
      { to: '/payments/top-up', label: 'nav.topup', icon: CreditCard, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
    ],
  },
  {
    label: 'nav.group.gov',
    items: [
      { to: '/risk-rules', label: 'nav.riskRules', icon: ShieldAlert, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN'] },
      { to: '/reports', label: 'nav.reports', icon: FileText, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR'] },
    ],
  },
]

type QuickResult = { id: string; title: string; detail: string; to: string; icon: typeof Search }
type InboxItem = { id: string; title: string; detail: string; createdAt: string; to: string; kind: 'approval' | 'activity' }

const SNOWFLAKES = Array.from({ length: 34 }, (_, i) => {
  const glyphs = ['❄', '❅', '❆', '•']
  const colors = [
    'rgba(86, 138, 182, 0.58)',
    'rgba(108, 160, 204, 0.52)',
    'rgba(71, 121, 165, 0.48)',
    'rgba(126, 174, 214, 0.62)',
  ]
  const glyph = glyphs[i % glyphs.length]
  const size = glyph === '•' ? 9 + (i % 4) * 2 : 11 + (i % 5) * 2.2
  return {
    id: i,
    glyph,
    style: {
      '--snow-left': `${((i * 29 + 5) % 96) + 2}%`,
      '--snow-size': `${size}px`,
      '--snow-duration': `${12 + (i % 8) * 2.1}s`,
      '--snow-delay': `${-((i * 1.7) % 18)}s`,
      '--snow-drift': `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 7)}px`,
      '--snow-opacity': `${0.38 + (i % 4) * 0.1}`,
      '--snow-color': colors[i % colors.length],
    } as CSSProperties,
  }
})

export default function Layout() {
  const { user, logout } = useAuth()
  const { lang, t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<QuickResult[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [inboxOpen, setInboxOpen] = useState(false)
  const [inboxFilter, setInboxFilter] = useState<'all' | 'approval' | 'activity'>('all')
  const [inboxItems, setInboxItems] = useState<InboxItem[]>([])
  const [inboxError, setInboxError] = useState('')
  const [readInboxIds, setReadInboxIds] = useState<string[]>([])

  useEffect(() => {
    if (!user?.id) {
      setReadInboxIds([])
      return
    }
    try {
      const saved = JSON.parse(localStorage.getItem(`pg_read_notifications_${user.id}`) || '[]') as string[]
      setReadInboxIds(Array.isArray(saved) ? saved : [])
    } catch {
      setReadInboxIds([])
    }
  }, [user?.id])
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [accountView, setAccountView] = useState<'menu' | 'appearance'>('menu')
  const [pendingCount, setPendingCount] = useState<number>(0)
  const [appearance, setAppearance] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('pg_appearance') || '{}') as { background?: string; surface?: string; intensity?: string; snow?: boolean }
      return { ...saved, snow: saved.snow ?? true }
    } catch {
      return { snow: true }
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
    setSearchOpen(false)
    setInboxOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!user) return
    let active = true
    const fetchPendingCount = async () => {
      try {
        const res = await api.get('/transfers?status=PENDING_APPROVAL&page=1&size=200')
        if (active && Array.isArray(res.data)) {
          setPendingCount(res.data.length)
        }
      } catch {
        // Ignore transient errors in badge polling
      }
    }
    fetchPendingCount()
    const onChanged = () => {
      fetchPendingCount()
    }
    window.addEventListener('pg:approvals-changed', onChanged)
    return () => {
      active = false
      window.removeEventListener('pg:approvals-changed', onChanged)
    }
  }, [user, location.pathname])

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
    root.dataset.pgSnow = appearance.snow ? 'on' : 'off'
    try {
      localStorage.setItem('pg_appearance', JSON.stringify(appearance))
    } catch {}
  }, [appearance])

  useEffect(() => {
    if (searchOpen) window.setTimeout(() => searchInputRef.current?.focus(), 0)
  }, [searchOpen])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
        setInboxOpen(false)
      }
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setInboxOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!searchOpen && !inboxOpen) return
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (searchOpen && !target.closest('[data-search-menu]')) setSearchOpen(false)
      if (inboxOpen && !target.closest('[data-inbox-menu]')) setInboxOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [searchOpen, inboxOpen])

  useEffect(() => {
    const term = searchTerm.trim().toLocaleLowerCase('tr-TR')
    if (!term) { setSearchResults([]); setSearchLoading(false); return }
    let cancelled = false
    const timer = window.setTimeout(async () => {
      setSearchLoading(true)
      try {
        setSearchError('')
        const [dealersRes, transfersRes] = await Promise.all([
          api.get('/dealers'),
          api.get('/transfers?page=1&size=100'),
        ])
        if (cancelled) return
        const dealers = (Array.isArray(dealersRes.data) ? dealersRes.data : []) as Array<{ id: number; dealer_code: string; name: string; city?: string | null; region?: string | null; status?: string }>
        const transfers = (Array.isArray(transfersRes.data) ? transfersRes.data : []) as Array<{ id: number; amount: string; status: string; type: string; sender_wallet_id?: number | null; receiver_wallet_id?: number | null }>
        const typeLabel: Record<string, string> = {
          B2B_TRANSFER: 'B2B Transfer',
          TOPUP: 'Bakiye Yükleme',
          BATCH_TOPUP: 'Toplu Dağıtım',
          REVERSAL: 'Ters Kayıt',
        }
        const statusLabel: Record<string, string> = {
          SUCCESS: 'Başarılı',
          PENDING_APPROVAL: 'Onay Bekliyor',
          RISK_REJECTED: 'Risk Reddi',
          REJECTED: 'Reddedildi',
          FAILED: 'Başarısız',
        }
        const matches: QuickResult[] = [
          ...dealers
            .filter((d) => `${d.dealer_code} ${d.name} ${d.city || ''} ${d.region || ''}`.toLocaleLowerCase('tr-TR').includes(term))
            .slice(0, 6)
            .map((d) => ({
              id: `dealer-${d.id}`,
              title: d.name,
              detail: `${d.dealer_code} · ${d.city || d.region || 'Türkiye'}${d.status === 'FROZEN' ? ' · Dondurulmuş' : ''}`,
              to: `/dealers/${d.id}`,
              icon: Building2,
            })),
          ...transfers
            .filter((t) => `${t.id} ${t.amount} ${t.status} ${t.type} ${typeLabel[t.type] || ''} ${statusLabel[t.status] || ''}`.toLocaleLowerCase('tr-TR').includes(term))
            .slice(0, 6)
            .map((t) => ({
              id: `transfer-${t.id}`,
              title: `İşlem #${t.id} · ${Number(t.amount).toLocaleString('tr-TR')} ₺`,
              detail: `${typeLabel[t.type] || t.type} · ${statusLabel[t.status] || t.status}`,
              to: t.status === 'PENDING_APPROVAL' ? '/transfers/approvals' : '/reports',
              icon: ArrowLeftRight,
            })),
        ].slice(0, 8)
        setSearchResults(matches)
      } catch {
        if (!cancelled) { setSearchResults([]); setSearchError('Arama şu anda yapılamıyor. API bağlantısını kontrol edin.') }
      } finally {
        if (!cancelled) setSearchLoading(false)
      }
    }, 200)
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [searchTerm])

  const loadInbox = async () => {
    if (!user) return
    setInboxError('')
    try {
      const [txRes, dealersRes] = await Promise.all([
        api.get('/transfers?page=1&size=100'),
        api.get('/dealers'),
      ])
      const transfers = (Array.isArray(txRes.data) ? txRes.data : []) as Array<{
        id: number
        amount: string
        status: string
        type: string
        created_at: string
        sender_wallet_id?: number | null
        receiver_wallet_id?: number | null
      }>
      const dealers = (Array.isArray(dealersRes.data) ? dealersRes.data : []) as Array<{
        id: number
        dealer_code: string
        name: string
        status: string
        wallet?: { id: number }
      }>

      const typeLabel: Record<string, string> = {
        B2B_TRANSFER: 'B2B Transfer',
        TOPUP: 'Bakiye Yükleme',
        BATCH_TOPUP: 'Toplu Dağıtım',
        REVERSAL: 'Ters Kayıt',
      }

      const role = user.role
      const isDealerRole = role === 'DEALER_MANAGER' || role === 'DEALER_OPERATOR'
      const items: InboxItem[] = []

      if (isDealerRole) {
        // Şube kullanıcıları yalnızca kendi şubesine/cüzdanına ait bildirimleri görür
        const ownDealer = dealers.find((d) => d.id === user.dealer_id) || dealers[0]
        const ownWalletId = ownDealer?.wallet?.id

        if (ownDealer?.status === 'FROZEN') {
          items.push({
            id: `frozen-own-${ownDealer.id}`,
            title: `Şubeniz donduruldu (${ownDealer.dealer_code})`,
            detail: `${ownDealer.name} için transferler geçici olarak durduruldu`,
            createdAt: new Date().toISOString(),
            to: `/dealers/${ownDealer.id}`,
            kind: 'activity',
          })
        }

        const ownTx = ownWalletId
          ? transfers.filter((t) => t.sender_wallet_id === ownWalletId || t.receiver_wallet_id === ownWalletId)
          : transfers

        for (const t of ownTx.slice(0, 15)) {
          const isIncoming = ownWalletId != null && t.receiver_wallet_id === ownWalletId
          const amt = `${Number(t.amount).toLocaleString('tr-TR')} ₺`
          if (t.status === 'PENDING_APPROVAL') {
            items.push({
              id: `dealer-pending-${t.id}`,
              title: `Onay bekleyen talebiniz #${t.id}`,
              detail: `${typeLabel[t.type] || t.type} · ${amt} · Merkez onayı bekleniyor`,
              createdAt: t.created_at,
              to: role === 'DEALER_MANAGER' ? '/transfers/approvals' : `/dealers/${ownDealer?.id ?? ''}`,
              kind: 'approval',
            })
          } else if (['RISK_REJECTED', 'REJECTED'].includes(t.status)) {
            items.push({
              id: `dealer-risk-${t.id}`,
              title: t.status === 'RISK_REJECTED' ? `Risk engeli #${t.id}` : `Reddedilen işlem #${t.id}`,
              detail: `${typeLabel[t.type] || t.type} · ${amt}`,
              createdAt: t.created_at,
              to: ownDealer ? `/dealers/${ownDealer.id}` : '/dashboard',
              kind: 'activity',
            })
          } else if (t.status === 'SUCCESS' && isIncoming) {
            items.push({
              id: `dealer-in-${t.id}`,
              title: `Şubenize gelen tutar #${t.id}`,
              detail: `${typeLabel[t.type] || t.type} · +${amt}`,
              createdAt: t.created_at,
              to: ownDealer ? `/dealers/${ownDealer.id}` : '/dashboard',
              kind: 'approval',
            })
          }
        }
      } else {
        // Merkez rolleri (SUPER_ADMIN, HQ_ADMIN, RISK_ADMIN, AUDITOR)
        if (['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN'].includes(role)) {
          for (const d of dealers.filter((x) => x.status === 'FROZEN').slice(0, 5)) {
            items.push({
              id: `frozen-dealer-${d.id}`,
              title: `Dondurulmuş şube: ${d.name}`,
              detail: `${d.dealer_code} · İnceleme / aktivasyon bekleniyor`,
              createdAt: new Date().toISOString(),
              to: `/dealers/${d.id}`,
              kind: 'activity',
            })
          }
        }

        const relevantTx = transfers.filter((t) => {
          if (role === 'RISK_ADMIN') return t.status === 'RISK_REJECTED' || t.status === 'PENDING_APPROVAL'
          if (role === 'AUDITOR') return ['PENDING_APPROVAL', 'RISK_REJECTED', 'REJECTED'].includes(t.status) || t.type === 'REVERSAL'
          return ['PENDING_APPROVAL', 'RISK_REJECTED', 'REJECTED'].includes(t.status)
        })

        for (const t of relevantTx.slice(0, 18)) {
          const amt = `${Number(t.amount).toLocaleString('tr-TR')} ₺`
          items.push({
            id: `${t.status}-${t.id}`,
            title:
              t.type === 'REVERSAL'
                ? `Ters kayıt (Reversal) #${t.id}`
                : t.status === 'PENDING_APPROVAL'
                  ? `Onay bekleyen transfer #${t.id}`
                  : t.status === 'RISK_REJECTED'
                    ? `Risk motoru engeli #${t.id}`
                    : `Reddedilen işlem #${t.id}`,
            detail: `${typeLabel[t.type] || t.type} · ${amt}`,
            createdAt: t.created_at,
            to: t.status === 'PENDING_APPROVAL' ? '/transfers/approvals' : '/reports',
            kind: t.status === 'PENDING_APPROVAL' ? 'approval' : 'activity',
          })
        }
      }

      setInboxItems(items.slice(0, 20))
    } catch {
      setInboxError('Bildirimler alınamadı. Sunucu bağlantısını kontrol edip yeniden deneyin.')
    }
  }

  useEffect(() => {
    if (!user) return
    void loadInbox()
    const interval = window.setInterval(() => { void loadInbox() }, 60_000)
    return () => window.clearInterval(interval)
  }, [user?.id, user?.role])

  const markInboxRead = (ids: string[]) => {
    if (!user?.id) return
    setReadInboxIds((current) => {
      const next = Array.from(new Set([...current, ...ids]))
      try { localStorage.setItem(`pg_read_notifications_${user.id}`, JSON.stringify(next)) } catch {}
      return next
    })
  }
  const unreadCount = inboxItems.filter((item) => !readInboxIds.includes(item.id)).length

  const toggle = () => setCollapsed((c) => !c)
  const signOut = () => {
    logout()
    navigate('/login')
  }

  const filteredGroups = navGroups
    .map((g) => ({
      ...g,
      items: g.items
        .filter((item) => !user || item.roles.includes(user.role))
        .map((item) =>
          item.to === '/transfers/approvals'
            ? { ...item, badge: pendingCount > 0 ? pendingCount : undefined }
            : item
        ),
    }))
    .filter((g) => g.items.length > 0)

  return (
    <SidebarContext.Provider value={{ collapsed, toggle }}>
      <div className="pg-workspace min-h-screen text-ink-800">
        {appearance.snow && (
          <div className="pg-snow" aria-hidden="true">
            {SNOWFLAKES.map((flake) => (
              <span key={flake.id} className="pg-snow-flake" style={flake.style}>
                {flake.glyph}
              </span>
            ))}
          </div>
        )}
        <div className="flex min-h-screen">

          {/* ══════════ COLLAPSIBLE SIDEBAR ══════════ */}
          <aside
            className={`
              pg-sidebar fixed inset-y-0 z-40 flex flex-col border-r text-slate-600
              shadow-elevated lg:shadow-none
              ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
              lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0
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
                        {t('page.title.default')}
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
              {filteredGroups.map((group, groupIndex) => (
                <div key={group.label} className={groupIndex > 0 ? 'mt-5 border-t border-slate-100 pt-4' : ''}>
                  {!collapsed && (
                    <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                      {t(group.label)}
                    </div>
                  )}
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          title={collapsed ? t(item.label) : undefined}
                          className={({ isActive }) =>
                            `group relative flex items-center rounded-xl transition-all duration-150 ${
                              collapsed ? 'justify-center px-0 py-3' : 'gap-3 px-3.5 py-2.5'
                            } ${
                              isActive
                                ? 'pg-sidebar-item-active shadow-sm font-semibold'
                                : 'pg-sidebar-item text-slate-600 hover:text-slate-950'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && (
                                <span className="pg-sidebar-accent absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full" />
                              )}
                              <Icon className={`h-[18px] w-[18px] shrink-0 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-700'}`} />
                              {!collapsed && (
                                <>
                                  <span className="text-sm font-medium">{t(item.label)}</span>
                                  {item.badge && item.badge > 0 && (
                                    <span className={`ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${isActive ? 'bg-rose-500 text-white' : 'bg-rose-500 text-white'}`}>
                                      {item.badge}
                                    </span>
                                  )}
                                </>
                              )}
                              {collapsed && item.badge && item.badge > 0 && (
                                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                              )}
                              {collapsed && (
                                <span className="tooltip left-full ml-3 whitespace-nowrap">
                                  {t(item.label)}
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

                <span className="font-display text-xl text-slate-950 font-bold sm:hidden">PayGuard</span>

                {/* Active Page Context (Section · Title) */}
                {(() => {
                  const ctx = getPageContext(location.pathname, t)
                  return (
                    <div className="hidden sm:flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex items-center rounded-md bg-copper-500/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-copper-600 whitespace-nowrap">
                        {ctx.section}
                      </span>
                      <span className="text-slate-300 select-none">/</span>
                      <span className="font-display text-lg font-semibold tracking-tight text-ink-950 truncate">
                        {ctx.title}
                      </span>
                    </div>
                  )
                })()}
              </div>

              {/* Right Action Icons */}
              <div className="flex items-center gap-2">
                {/* Quick Search Trigger Pill */}
                <div className="relative" data-search-menu>
                  <button
                    type="button"
                    aria-label="Arama yap"
                    title="Hızlı Arama (Ctrl+K)"
                    onClick={() => { setSearchOpen((open) => !open); setInboxOpen(false) }}
                    aria-expanded={searchOpen}
                    className="flex h-9 items-center gap-2 rounded-xl border border-line bg-paper/70 px-3 text-xs font-medium text-slate-500 transition hover:border-line-dark hover:bg-paper hover:text-ink-900"
                  >
                    <Search className="h-3.5 w-3.5 text-brand-700" />
                    <span className="hidden md:inline">
                      {lang === 'en' ? 'Search dealer, city, or tx…' : 'Bayi, şehir veya işlem ara…'}
                    </span>
                    <kbd className="hidden sm:inline-flex items-center rounded border border-line bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-400">
                      Ctrl K
                    </kbd>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setAppearance((current) => ({ ...current, snow: !current.snow }))}
                  className={`btn-icon ${appearance.snow ? '!bg-sky-50 !text-sky-700 ring-1 ring-sky-200' : ''}`}
                  aria-label="Kar temasını aç veya kapat"
                  aria-pressed={!!appearance.snow}
                  title={appearance.snow ? 'Kar Teması: Açık (Kapatmak için tıkla)' : 'Kar Teması: Kapalı (Açmak için tıkla)'}
                >
                  <SnowflakeIcon className="h-[18px] w-[18px]" />
                </button>
                <LanguageToggle />
                <div className="relative" data-inbox-menu>
                  <button className="btn-icon relative" aria-label={`Bildirimler${unreadCount ? `, ${unreadCount} okunmamış` : ''}`} title="Bildirimler" onClick={() => { setInboxOpen((open) => !open); setSearchOpen(false) }} aria-expanded={inboxOpen}>
                    <Bell className="h-[18px] w-[18px]" />
                    {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                  </button>
                </div>
                {searchOpen && (
                  <div
                    data-search-menu
                    className="absolute right-4 top-[calc(100%+0.6rem)] z-[60] w-[min(30rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_64px_-20px_rgba(15,23,42,0.3)] sm:right-28"
                    role="dialog"
                    aria-label="Sistemde ara"
                  >
                    <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/50 px-4 py-1">
                      <Search className="h-4 w-4 shrink-0 text-brand-700" />
                      <input
                        ref={searchInputRef}
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' && searchResults[0]) {
                            navigate(searchResults[0].to)
                            setSearchOpen(false)
                            setSearchTerm('')
                          }
                        }}
                        className="h-11 min-w-0 flex-1 !rounded-none !border-0 !bg-transparent !px-0 !shadow-none !ring-0 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:!border-0 focus:!ring-0"
                        placeholder="Bayi adı, kodu veya işlem no ara…"
                        aria-label="Bayi veya işlem ara"
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          onClick={() => setSearchTerm('')}
                          className="rounded-md p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
                          aria-label="Aramayı temizle"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <kbd className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-500 shadow-2xs">
                        ESC
                      </kbd>
                    </div>

                    <div className="max-h-80 overflow-y-auto p-2">
                      {searchLoading ? (
                        <p className="px-3 py-6 text-center text-sm text-slate-500">Kayıtlar aranıyor…</p>
                      ) : searchError ? (
                        <p className="px-3 py-6 text-center text-sm text-rose-700" role="alert">{searchError}</p>
                      ) : searchTerm.trim() && searchResults.length === 0 ? (
                        <p className="px-3 py-6 text-center text-sm text-slate-500">Eşleşen bayi veya işlem bulunamadı.</p>
                      ) : !searchTerm.trim() ? (
                        <div className="p-1.5">
                          <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Hızlı Geçiş</p>
                          <div className="space-y-0.5">
                            {filteredGroups.flatMap((g) => g.items).slice(0, 5).map((item) => {
                              const Icon = item.icon
                              return (
                                <button
                                  key={item.to}
                                  type="button"
                                  onClick={() => {
                                    navigate(item.to)
                                    setSearchOpen(false)
                                  }}
                                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50"
                                >
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                                    <Icon className="h-4 w-4" />
                                  </span>
                                  <span className="text-sm font-medium text-slate-800">{item.label}</span>
                                  <ChevronRight className="ml-auto h-4 w-4 text-slate-300" />
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ) : (
                        searchResults.map((result) => {
                          const Icon = result.icon
                          return (
                            <button
                              key={result.id}
                              type="button"
                              onClick={() => {
                                navigate(result.to)
                                setSearchOpen(false)
                                setSearchTerm('')
                              }}
                              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                                <Icon className="h-4 w-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-slate-800">{result.title}</span>
                                <span className="block truncate text-xs text-slate-500">{result.detail}</span>
                              </span>
                              <ChevronRight className="ml-auto h-4 w-4 text-slate-300" />
                            </button>
                          )
                        })
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-2 text-xs text-slate-500">
                      <span>Erişim yetkiniz dahilindeki kayıtlar</span>
                      <span className="font-mono text-[11px] text-slate-400">Ctrl + K</span>
                    </div>
                  </div>
                )}
                {inboxOpen && (() => {
                  const visibleInbox = inboxFilter === 'all' ? inboxItems : inboxItems.filter((i) => i.kind === inboxFilter)
                  return (
                    <div
                      data-inbox-menu
                      className="absolute right-4 top-[calc(100%+0.6rem)] z-[60] w-[min(25rem,calc(100vw-1rem))] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_64px_-20px_rgba(15,23,42,0.28)] sm:right-16"
                      role="dialog"
                      aria-label="Bildirimler"
                    >
                      <div className="border-b border-line bg-paper/60 px-4 py-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-ink-950">Bildirim Merkezi</p>
                            <p className="text-[11px] text-slate-500">Onay bekleyen işlemler ve risk uyarıları</p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <button type="button" onClick={() => void loadInbox()} className="text-xs font-semibold text-brand-700 hover:text-brand-600">
                              Yenile
                            </button>
                            {unreadCount > 0 && (
                              <button type="button" onClick={() => markInboxRead(inboxItems.map((item) => item.id))} className="text-xs font-semibold text-slate-500 hover:text-ink-900">
                                Tümünü oku
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="mt-2.5 flex items-center gap-1.5">
                          {(
                            [
                              { id: 'all', label: `Tümü (${inboxItems.length})` },
                              { id: 'approval', label: 'Onaylar' },
                              { id: 'activity', label: 'Risk / Red' },
                            ] as const
                          ).map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setInboxFilter(tab.id)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                inboxFilter === tab.id
                                  ? 'bg-ink-950 text-white'
                                  : 'bg-white text-slate-600 border border-line hover:bg-paper-alt'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="max-h-[min(24rem,65vh)] overflow-y-auto p-2 space-y-1">
                        {inboxError ? (
                          <div className="p-4 text-center">
                            <p className="text-sm text-rose-700">{inboxError}</p>
                            <button type="button" onClick={() => void loadInbox()} className="mt-2 text-xs font-semibold text-brand-700">
                              Tekrar dene
                            </button>
                          </div>
                        ) : visibleInbox.length === 0 ? (
                          <p className="px-4 py-9 text-center text-sm text-slate-500">Bu kategoride bildirim yok.</p>
                        ) : (
                          visibleInbox.map((item) => {
                            const isRead = readInboxIds.includes(item.id)
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  markInboxRead([item.id])
                                  navigate(item.to)
                                  setInboxOpen(false)
                                }}
                                className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-paper/80 ${isRead ? 'opacity-65' : 'bg-paper/35'}`}
                              >
                                <span
                                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                    item.kind === 'approval'
                                      ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70'
                                      : 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/70'
                                  }`}
                                >
                                  {item.kind === 'approval' ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-xs font-bold text-ink-950">{item.title}</span>
                                  <span className="mt-0.5 block text-xs font-medium tabular-nums text-slate-600">{item.detail}</span>
                                  <span className="mt-1 block text-[10px] text-slate-400">
                                    {new Date(item.createdAt).toLocaleString('tr-TR')}
                                  </span>
                                </span>
                                {!isRead && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-copper-500" aria-label="Okunmadı" />}
                              </button>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )
                })()}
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
                    <div role="menu" aria-label="Hesap yönetimi" className="absolute right-0 top-[calc(100%+0.65rem)] z-[60] w-[min(21rem,calc(100vw-1rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_-20px_rgba(15,23,42,0.28)]">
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
                        <button type="button" role="menuitem" onClick={() => { setAccountOpen(false); navigate('/account/security?tab=password') }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><KeyRound className="h-4 w-4" /></span>
                          <span><span className="block text-xs font-semibold text-slate-800">Parola ve güvenlik</span><span className="mt-0.5 block text-xs text-slate-500">Sistem içinden parola ve oturum yönetimi</span></span>
                        </button>
                        <button type="button" role="menuitem" onClick={() => { setAccountOpen(false); navigate('/account/security?tab=2fa') }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><ShieldCheck className="h-4 w-4" /></span>
                          <span><span className="block text-xs font-semibold text-slate-800">İki adımlı doğrulama</span><span className="mt-0.5 block text-xs text-slate-500">6 haneli tek kullanımlık OTP doğrulaması</span></span>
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
                          <p className="mt-0.5 text-xs text-slate-500">Çalışma alanınız için zemin deseni ve tonunu seçin.</p>
                          <div className="mt-2.5 grid grid-cols-3 gap-2">
                            {[
                              { id: 'default', label: 'Düz krem' },
                              { id: 'waves', label: 'Dalgalar' },
                              { id: 'contours', label: 'Konturlar' },
                              { id: 'hexagons', label: 'Altıgenler' },
                              { id: 'light', label: 'Işık' },
                            ].map((item) => {
                              const selected = (appearance.background || 'default') === item.id
                              return <button key={item.id} type="button" aria-pressed={selected} onClick={() => setAppearance((current) => ({ ...current, background: item.id }))} className={`appearance-swatch appearance-swatch-${item.id} ${selected ? 'is-selected' : ''}`}><span>{selected && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-700 text-white shadow-sm"><Check className="h-3 w-3" /></span>}</span><small>{item.label}</small></button>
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
                        <section className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <span className="flex items-center gap-2"><SnowflakeIcon className="h-4 w-4 text-sky-700" /><span><span className="block text-xs font-bold text-slate-800">Kar teması</span><span className="mt-0.5 block text-xs text-slate-500">Üstten süzülen hafif kar taneleri</span></span></span>
                          <button type="button" role="switch" aria-checked={!!appearance.snow} aria-label="Kar temasını aç veya kapat" onClick={() => setAppearance((current) => ({ ...current, snow: !current.snow }))} className={`appearance-switch ${appearance.snow ? 'is-on' : ''}`}><span /></button>
                        </section>
                        <button type="button" onClick={() => setAppearance({ snow: true })} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"><RotateCcw className="h-3 w-3" /> Varsayılana dön</button>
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
