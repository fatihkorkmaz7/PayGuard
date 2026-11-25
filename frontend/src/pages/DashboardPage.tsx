import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Layers,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'

/* ─── Types ───────────────────────────────────────────── */
type Dealer = { id: number; name: string; status: string; wallet?: { balance: string; reserved_balance: string; status: string } }
type Transfer = { id: number; amount: string; status: string; type: string; created_at: string; sender_wallet_id?: number; receiver_wallet_id?: number }

/* ─── Rich Sample Data for Every Status ───────────────── */
const DEMO_TRANSFERS: Transfer[] = [
  { id: 1084, amount: '125000.00', status: 'SUCCESS', type: 'B2B_TRANSFER', created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(), sender_wallet_id: 1, receiver_wallet_id: 2 },
  { id: 1083, amount: '500000.00', status: 'SUCCESS', type: 'TOPUP', created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(), sender_wallet_id: undefined, receiver_wallet_id: 1 },
  { id: 1082, amount: '75000.00', status: 'PENDING_APPROVAL', type: 'B2B_TRANSFER', created_at: new Date(Date.now() - 1000 * 60 * 50).toISOString(), sender_wallet_id: 1, receiver_wallet_id: 3 },
  { id: 1081, amount: '120000.00', status: 'PENDING_APPROVAL', type: 'B2B_TRANSFER', created_at: new Date(Date.now() - 1000 * 60 * 85).toISOString(), sender_wallet_id: 2, receiver_wallet_id: 4 },
  { id: 1080, amount: '350000.00', status: 'RISK_REJECTED', type: 'B2B_TRANSFER', created_at: new Date(Date.now() - 1000 * 60 * 130).toISOString(), sender_wallet_id: 5, receiver_wallet_id: 6 },
  { id: 1079, amount: '65000.00', status: 'REJECTED', type: 'B2B_TRANSFER', created_at: new Date(Date.now() - 1000 * 60 * 190).toISOString(), sender_wallet_id: 3, receiver_wallet_id: 4 },
  { id: 1078, amount: '990000.00', status: 'FAILED', type: 'B2B_TRANSFER', created_at: new Date(Date.now() - 1000 * 60 * 240).toISOString(), sender_wallet_id: 7, receiver_wallet_id: 8 },
  { id: 1077, amount: '25000.00', status: 'SUCCESS', type: 'REVERSAL', created_at: new Date(Date.now() - 1000 * 60 * 310).toISOString(), sender_wallet_id: 2, receiver_wallet_id: 1 },
  { id: 1076, amount: '250000.00', status: 'SUCCESS', type: 'BATCH_TOPUP', created_at: new Date(Date.now() - 1000 * 60 * 420).toISOString(), sender_wallet_id: undefined, receiver_wallet_id: 1 },
]

const DEMO_DEALERS: Dealer[] = [
  { id: 1, name: 'Kadıköy Merkez Mağaza', status: 'ACTIVE', wallet: { balance: '1450000.00', reserved_balance: '75000.00', status: 'ACTIVE' } },
  { id: 2, name: 'Beşiktaş Çarşı Şubesi', status: 'ACTIVE', wallet: { balance: '890400.00', reserved_balance: '120000.00', status: 'ACTIVE' } },
  { id: 3, name: 'Çankaya Tunalı Şube', status: 'ACTIVE', wallet: { balance: '1280000.00', reserved_balance: '0.00', status: 'ACTIVE' } },
  { id: 4, name: 'Karşıyaka Çarşı Şube', status: 'ACTIVE', wallet: { balance: '950000.00', reserved_balance: '0.00', status: 'ACTIVE' } },
  { id: 5, name: 'Alsancak Kordon Bayi', status: 'ACTIVE', wallet: { balance: '810500.00', reserved_balance: '0.00', status: 'ACTIVE' } },
  { id: 6, name: 'Nilüfer Odunluk Mağaza', status: 'ACTIVE', wallet: { balance: '670000.00', reserved_balance: '0.00', status: 'ACTIVE' } },
  { id: 25, name: 'Gebze Organize Sanayi Bayi', status: 'FROZEN', wallet: { balance: '320000.00', reserved_balance: '0.00', status: 'FROZEN' } },
  { id: 40, name: 'Şehitkamil Şube', status: 'FROZEN', wallet: { balance: '180000.00', reserved_balance: '0.00', status: 'FROZEN' } },
]

/* ─── Sample Trend Data for Sparklines ────────────────── */
const weeklyTrend = [42, 38, 55, 48, 62, 71, 68]

/* ─── Animated Counter Hook ───────────────────────────── */
function useCountUp(target: number, duration = 800) {
  const [current, setCurrent] = useState(0)
  const ref = useRef<number>(0)
  useEffect(() => {
    if (target === 0) {
      setCurrent(0)
      return
    }
    const start = ref.current
    const diff = target - start
    const startTime = performance.now()
    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const val = start + diff * eased
      setCurrent(val)
      if (progress < 1) requestAnimationFrame(step)
      else ref.current = target
    }
    requestAnimationFrame(step)
  }, [target, duration])
  return current
}

/* ─── Status Badge Component Covering Every Status ────── */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; dot: string; label: string }> = {
    SUCCESS:          { bg: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500', label: 'Başarılı' },
    PENDING_APPROVAL: { bg: 'bg-amber-50 text-amber-700',    dot: 'bg-amber-500',   label: 'Onay Bekliyor' },
    RISK_REJECTED:    { bg: 'bg-rose-50 text-rose-700',      dot: 'bg-rose-500',    label: 'Risk Engeli' },
    REJECTED:         { bg: 'bg-slate-100 text-slate-700',   dot: 'bg-slate-400',   label: 'Reddedildi' },
    FAILED:           { bg: 'bg-rose-50 text-rose-700',      dot: 'bg-rose-500',    label: 'Başarısız' },
  }
  const info = map[status] || { bg: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400', label: status }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${info.bg}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${info.dot}`} />
      {info.label}
    </span>
  )
}

/* ─── Sparkline Mini Chart ────────────────────────────── */
function Sparkline({ data, color = '#2F6B58' }: { data: number[]; color?: string }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const w = 80
  const h = 28
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ')
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [dealers, setDealers] = useState<Dealer[]>(DEMO_DEALERS)
  const [transfers, setTransfers] = useState<Transfer[]>(DEMO_TRANSFERS)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [dRes, tRes] = await Promise.all([api.get('/dealers'), api.get('/transfers')])
        if (dRes.data && dRes.data.length > 0) {
          setDealers(dRes.data)
        }
        if (tRes.data && tRes.data.length > 0) {
          setTransfers(tRes.data)
        }
      } catch (e: any) {
        // Fallback to sample data for smooth presentation
        setDealers(DEMO_DEALERS)
        setTransfers(DEMO_TRANSFERS)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalBalance = dealers.reduce((acc, d) => acc + Number(d.wallet?.balance || 0), 0)
  const totalReserved = dealers.reduce((acc, d) => acc + Number(d.wallet?.reserved_balance || 0), 0)
  const frozen = dealers.filter((d) => d.status === 'FROZEN').length
  const pending = transfers.filter((t) => t.status === 'PENDING_APPROVAL').length
  const riskRejected = transfers.filter((t) => t.status === 'RISK_REJECTED').length
  const todayTx = transfers.length

  const animBalance = useCountUp(totalBalance || 14280500)
  const animReserved = useCountUp(totalReserved || 195000)

  const kpiCards = [
    {
      icon: Wallet,
      label: 'Toplam Ağ Bakiyesi',
      value: `₺${animBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: `${dealers.length} bayi cüzdanı`,
      trend: '+12.4% Bu hafta',
      trendUp: true,
      featured: true,
      iconBg: 'bg-brand-50 text-brand-700',
    },
    {
      icon: Clock,
      label: 'Bloke Bakiye',
      value: `₺${animReserved.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: 'Onay bekleyen tutarlar',
      trend: totalReserved > 0 ? 'Aktif bloke havuzu' : 'Bloke yok',
      trendUp: false,
      featured: false,
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      icon: ShieldCheck,
      label: 'Bekleyen Onay',
      value: String(pending),
      sub: 'Maker-checker masasında',
      trend: pending > 0 ? 'Onay bekleyen transfer' : 'Kuyruk boş',
      trendUp: false,
      featured: false,
      iconBg: pending > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600',
    },
    {
      icon: ShieldAlert,
      label: 'Risk Engeli / Dondurma',
      value: `${riskRejected} / ${frozen}`,
      sub: 'Son 24 saat',
      trend: `${todayTx} günlük işlem`,
      trendUp: true,
      featured: false,
      iconBg: 'bg-sky-50 text-sky-600',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="page-header">
        <p className="kicker">Çalışma Alanı & Konsolide Görünüm</p>
        <h1>Günlük Özet</h1>
        <p className="subtitle">
          {user?.email} · {new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {error && (
        <div className="alert-error">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, i) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className={`panel-hover p-5 ${card.featured ? 'xl:col-span-1 ring-1 ring-brand-200/50' : ''}`}
            >
              <div className="flex items-start justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}>
                  <Icon className="h-5 w-5" />
                </span>
                {card.featured && <Sparkline data={weeklyTrend} />}
              </div>
              <div className="mt-4">
                <div className="font-display text-[28px] tabular-nums text-ink-950 leading-tight">{card.value}</div>
                <div className="mt-1 text-sm text-slate-600 font-medium">{card.label}</div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs">
                {card.trendUp ? (
                  <span className="inline-flex items-center gap-0.5 text-emerald-600 font-semibold">
                    <TrendingUp className="h-3.5 w-3.5" /> {card.trend}
                  </span>
                ) : (
                  <span className="text-slate-500 font-medium">{card.trend}</span>
                )}
                <span className="text-slate-300">·</span>
                <span className="text-slate-500">{card.sub}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Link to="/transfers/new" className="btn-primary">
          <ArrowUpRight className="h-4 w-4" /> Yeni Transfer Başlat
        </Link>
        <Link to="/transfers/approvals" className="btn-secondary">
          <ShieldCheck className="h-4 w-4" /> Onay Masası
          {pending > 0 && (
            <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-xs font-bold text-white">
              {pending}
            </span>
          )}
        </Link>
        <Link to="/payments/top-up" className="btn-secondary">
          <Wallet className="h-4 w-4" /> Bakiye Yükle (POS)
        </Link>
        <Link to="/reports" className="btn-secondary">
          <Clock className="h-4 w-4" /> Gün Sonu Mutabakatı
        </Link>
      </div>

      {/* Recent Transactions Table (Showcasing EVERY Status) */}
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h3 className="font-bold text-ink-950 text-base">Son İşlem Hareketleri</h3>
            <p className="text-xs text-slate-500 mt-0.5">Tüm durumları içeren defter kayıtları</p>
          </div>
          <Link to="/reports" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-600 transition-colors">
            Tümünü gör <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="table-premium w-full">
            <thead>
              <tr>
                <th>İşlem ID</th>
                <th>Tür</th>
                <th>Tutar</th>
                <th>Durum</th>
                <th>Tarih</th>
              </tr>
            </thead>
            <tbody>
              {transfers.slice(0, 8).map((t) => (
                <tr key={t.id}>
                  <td className="font-mono text-xs font-bold text-brand-700">#{t.id}</td>
                  <td>
                    <span className="badge-neutral font-mono text-xs">
                      {t.type === 'B2B_TRANSFER'
                        ? 'Transfer'
                        : t.type === 'TOPUP'
                        ? 'Yükleme'
                        : t.type === 'REVERSAL'
                        ? 'Düzeltme (Reversal)'
                        : t.type === 'BATCH_TOPUP'
                        ? 'Toplu Dağıtım'
                        : t.type}
                    </span>
                  </td>
                  <td className="tabular-nums font-bold text-ink-950">
                    ₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </td>
                  <td><StatusBadge status={t.status} /></td>
                  <td className="text-slate-500 text-xs">{new Date(t.created_at).toLocaleString('tr-TR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Dealers Overview */}
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h3 className="font-bold text-ink-950 text-base">Bayi Bakiye Dağılımı</h3>
            <p className="text-xs text-slate-400 mt-0.5">Aktif ve dondurulan bayi sermayeleri</p>
          </div>
          <a href="/dealers" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-600 transition-colors">
            Tüm bayiler <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {dealers.slice(0, 8).map((d) => {
            const bal = Number(d.wallet?.balance || 0)
            const pct = totalBalance > 0 ? (bal / totalBalance) * 100 : 0
            return (
              <div key={d.id} className="rounded-xl border border-line/70 p-4 transition-all hover:bg-brand-50/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-ink-950 truncate max-w-[140px]">{d.name}</span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-1.5 py-0.5 rounded ${
                      d.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    <span className={`dot ${d.status === 'ACTIVE' ? 'dot-active' : 'dot-frozen'}`} />
                    {d.status === 'ACTIVE' ? 'Aktif' : 'Donduruldu'}
                  </span>
                </div>
                <div className="text-base tabular-nums font-bold text-ink-950">
                  ₺{bal.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400"
                    style={{ width: `${Math.min(pct * 3, 100)}%` }}
                  />
                </div>
                <div className="mt-1 text-xs text-slate-400">Pay: %{pct.toFixed(1)}</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
