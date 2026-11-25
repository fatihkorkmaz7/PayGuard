import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Building2, ArrowLeftRight, ShieldCheck, FileText, LogOut, Landmark, CreditCard } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
  { to: '/dealers', label: 'Bayiler & Cüzdanlar', icon: Building2, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
  { to: '/transfers/new', label: 'Transfer', icon: ArrowLeftRight, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
  { to: '/transfers/approvals', label: 'Onay Masası', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR'] },
  { to: '/payments/top-up', label: 'Bakiye Yükle', icon: CreditCard, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'DEALER_MANAGER', 'DEALER_OPERATOR'] },
  { to: '/risk-rules', label: 'Risk Kuralları', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN'] },
  { to: '/reports', label: 'Raporlar & Mutabakat', icon: FileText, roles: ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN', 'AUDITOR'] },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        <aside className="w-64 bg-slate-950 text-slate-100 flex flex-col">
          <div className="px-6 py-5 border-b border-slate-800">
            <div className="flex items-center gap-2 text-white font-semibold text-lg">
              <Landmark className="w-5 h-5 text-brand-500" />
              PayGuard
            </div>
            <p className="text-xs text-slate-400 mt-1">B2B Cüzdan & Ödeme Yönetimi</p>
          </div>
          <nav className="flex-1 px-3 py-4 space-y-1">
            {navItems.filter((i) => !user || i.roles.includes(user.role)).map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                      isActive ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
          <div className="p-4 border-t border-slate-800">
            <div className="text-xs text-slate-400 mb-2 truncate">{user?.email}</div>
            <div className="text-xs text-slate-500 mb-3">{user?.role}</div>
            <button
              onClick={() => { logout(); navigate('/login') }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm"
            >
              <LogOut className="w-4 h-4" /> Çıkış
            </button>
          </div>
        </aside>
        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
