import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowRight, Landmark, Menu, X } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const links = [
  { to: '/platform', label: 'Platform' },
  { to: '/urun', label: 'Ürün görünümü' },
  { to: '/guvenlik', label: 'Güvenlik' },
  { to: '/sss', label: 'SSS' },
]

export default function PublicSiteLayout() {
  const { user } = useAuth()
  const [mobileMenu, setMobileMenu] = useState(false)

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setMobileMenu(false)}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white"><Landmark className="h-5 w-5" /></span>
            <span><strong className="block font-display text-xl font-bold tracking-tight text-slate-950">PayGuard</strong><small className="block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">B2B Finans Platformu</small></span>
          </Link>
          <nav aria-label="Ana navigasyon" className="hidden items-center gap-1.5 md:flex">
            {links.map((link) => <NavLink key={link.to} to={link.to} className={({ isActive }) => `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}>{link.label}</NavLink>)}
          </nav>
          <div className="hidden items-center gap-2 sm:flex">
            {user ? <Link to="/dashboard" className="btn-primary !rounded-xl !px-4 !py-2.5 text-sm">Çalışma alanı <ArrowRight className="h-4 w-4" /></Link> : <Link to="/login" className="btn-primary !rounded-xl !px-4 !py-2.5 text-sm">Giriş yap <ArrowRight className="h-4 w-4" /></Link>}
          </div>
          <button type="button" onClick={() => setMobileMenu((open) => !open)} aria-label={mobileMenu ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={mobileMenu} className="rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden">{mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
        {mobileMenu && <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"><nav className="mx-auto grid max-w-7xl gap-1" aria-label="Mobil navigasyon">{links.map((link) => <NavLink key={link.to} to={link.to} onClick={() => setMobileMenu(false)} className={({ isActive }) => `rounded-xl px-3 py-3 text-sm font-semibold ${isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-700 hover:bg-slate-50'}`}>{link.label}</NavLink>)}<Link to={user ? '/dashboard' : '/login'} onClick={() => setMobileMenu(false)} className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white">{user ? 'Çalışma alanı' : 'Giriş yap'} <ArrowRight className="h-4 w-4" /></Link></nav></div>}
      </header>
      <main><Outlet /></main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2 text-slate-700"><Landmark className="h-4 w-4 text-brand-700" /><span className="font-display text-base font-bold">PayGuard</span><span className="text-sm text-slate-400">B2B finans operasyonları</span></Link>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-500">{links.map((link) => <Link key={link.to} to={link.to} className="hover:text-brand-700">{link.label}</Link>)}</nav>
          <p className="text-xs text-slate-400">© 2026 PayGuard</p>
        </div>
      </footer>
    </div>
  )
}
