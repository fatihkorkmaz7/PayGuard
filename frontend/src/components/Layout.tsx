import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ArrowLeftRight, Building2, CreditCard, FileText, Landmark, LayoutDashboard, LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: 'Süper yönetici',
  HQ_ADMIN: 'Merkez yönetici',
  RISK_ADMIN: 'Risk yöneticisi',
  AUDITOR: 'Denetçi',
  DEALER_MANAGER: 'Bayi yöneticisi',
  DEALER_OPERATOR: 'Bayi operatörü',
}

const navItems = [
  { to: '/dashboard', label: 'Özet', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
  { to: '/dealers', label: 'Bayiler', icon: Building2, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
  { to: '/transfers/new', label: 'Transfer', icon: ArrowLeftRight, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
  { to: '/transfers/approvals', label: 'Onay masası', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR'] },
  { to: '/payments/top-up', label: 'Bakiye yükle', icon: CreditCard, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
  { to: '/risk-rules', label: 'Risk kuralları', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN'] },
  { to: '/reports', label: 'Raporlar', icon: FileText, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR'] },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const items = navItems.filter((item) => !user || item.roles.includes(user.role))

  const signOut = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-paper text-ink-950">
      <div className="flex min-h-screen">
        <aside className={`${open ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 z-30 flex w-72 flex-col bg-ink-950 text-slate-100 transition lg:static lg:translate-x-0`}>
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
            <div>
              <div className="flex items-center gap-2 font-display text-2xl text-white">
                <Landmark className="h-5 w-5 text-copper-500" />
                PayGuard
              </div>
              <p className="mt-1 text-xs text-white/50">Cüzdan ve ödeme masası</p>
            </div>
            <button className="rounded-md p-1 text-white/70 lg:hidden" onClick={() => setOpen(false)} aria-label="Menüyü kapat">
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Ana menü">
            {items.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                      isActive ? 'bg-white text-ink-950' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
          <div className="border-t border-white/10 p-4">
            <div className="truncate text-sm text-white">{user?.email}</div>
            <div className="mb-3 text-xs text-white/50">{user ? roleLabels[user.role] || user.role : ''}</div>
            <button onClick={signOut} className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/15">
              <LogOut className="h-4 w-4" /> Çıkış
            </button>
          </div>
        </aside>
        {open && <button className="fixed inset-0 z-20 bg-ink-950/40 lg:hidden" aria-label="Menüyü kapat" onClick={() => setOpen(false)} />}
        <div className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 lg:hidden">
            <button className="rounded-md p-2" onClick={() => setOpen(true)} aria-label="Menüyü aç">
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-xl">PayGuard</span>
            <span className="w-9" />
          </header>
          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
