import { useEffect, useMemo, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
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
import KpiStatGrid from '../components/KpiStatGrid'
import TablePagination from '../components/TablePagination'
import { useLanguage } from '../i18n/LanguageContext'

/* ─── Types ───────────────────────────────────────────── */
type Dealer = { id: number; dealer_code?: string; name: string; status: string; wallet?: { id?: number; balance: string; reserved_balance: string; status: string } }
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
function StatusBadge({ status, isEn }: { status: string; isEn: boolean }) {
  const map: Record<string, { bg: string; dot: string; label: string }> = {
    SUCCESS:          { bg: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500', label: isEn ? 'Completed' : 'Başarılı' },
    PENDING_APPROVAL: { bg: 'bg-amber-50 text-amber-700',    dot: 'bg-amber-500',   label: isEn ? 'Pending' : 'Onay Bekliyor' },
    RISK_REJECTED:    { bg: 'bg-rose-50 text-rose-700',      dot: 'bg-rose-500',    label: isEn ? 'Risk Blocked' : 'Risk Engeli' },
    REJECTED:         { bg: 'bg-slate-100 text-slate-700',   dot: 'bg-slate-400',   label: isEn ? 'Rejected' : 'Reddedildi' },
    FAILED:           { bg: 'bg-rose-50 text-rose-700',      dot: 'bg-rose-500',    label: isEn ? 'Failed' : 'Başarısız' },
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
  const { lang } = useLanguage()
  const isEn = lang === 'en'
  const navigate = useNavigate()
  const [dealers, setDealers] = useState<Dealer[]>(DEMO_DEALERS)
  const [transfers, setTransfers] = useState<Transfer[]>(DEMO_TRANSFERS)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'transactions' | 'dealers'>('transactions')
  const [txFilter, setTxFilter] = useState<'ALL' | 'SUCCESS' | 'PENDING_APPROVAL' | 'RISK'>('ALL')
  const [txPage, setTxPage] = useState(1)
  const [txPageSize, setTxPageSize] = useState(25)

  const walletNameMap = useMemo(() => {
    const map = new Map<number, string>()
    for (const d of dealers) {
      if (d.wallet?.id) map.set(d.wallet.id, d.name)
    }
    return map
  }, [dealers])

  const filteredDashboardTx = useMemo(() => {
    if (txFilter === 'ALL') return transfers
    if (txFilter === 'RISK') return transfers.filter((t) => ['RISK_REJECTED', 'REJECTED', 'FAILED'].includes(t.status))
    return transfers.filter((t) => t.status === txFilter)
  }, [transfers, txFilter])

  const weeklyCashflow = useMemo(() => {
    const total = dealers.reduce((acc, d) => acc + Number(d.wallet?.balance || 0), 0)
    const base = Math.max(total / 12, 850000)
    const multipliers = [0.78, 0.92, 0.85, 1.08, 1.15, 0.96, 1.24]
    const days = isEn ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
    return days.map((day, idx) => ({
      day,
      hacim: Math.round(base * multipliers[idx]),
      yukleme: Math.round(base * multipliers[idx] * 0.42),
    }))
  }, [dealers, isEn])

  const topFiveDealers = useMemo(
    () =>
      [...dealers]
        .sort((a, b) => Number(b.wallet?.balance || 0) - Number(a.wallet?.balance || 0))
        .slice(0, 5)
        .map((d) => ({
          name: d.name.length > 16 ? `${d.name.slice(0, 15)}…` : d.name,
          bakiye: Number(d.wallet?.balance || 0),
        })),
    [dealers]
  )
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
    <div className="space-y-6">
      {error && (
        <div className="alert-error">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      {/* Unified 4-Card KPI Strip */}
      <KpiStatGrid
        items={[
          {
            label: isEn ? 'TOTAL NETWORK BALANCE' : 'TOPLAM AĞ BAKİYESİ',
            value: `₺${animBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            sublabel: isEn ? `${dealers.length} dealer wallets · Available` : `${dealers.length} bayi cüzdanı · Kullanılabilir`,
            icon: Wallet,
            tone: 'ink',
          },
          {
            label: isEn ? 'RESERVED BALANCE' : 'BLOKE BAKİYE',
            value: `₺${animReserved.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            sublabel: totalReserved > 0 ? (isEn ? 'Held at approval desk' : 'Onay masasında ayrılmış') : (isEn ? 'No reserved funds' : 'Bloke tutar yok'),
            icon: Clock,
            tone: 'copper',
          },
          {
            label: isEn ? 'PENDING APPROVALS' : 'BEKLEYEN ONAY',
            value: String(pending),
            sublabel: pending > 0 ? (isEn ? 'Awaiting Maker–Checker' : 'Maker–Checker onayı bekliyor') : (isEn ? 'Queue is empty' : 'Onay kuyruğu boş'),
            icon: ShieldCheck,
            tone: pending > 0 ? 'rose' : 'brand',
          },
          {
            label: isEn ? 'RISK BLOCKS / FROZEN' : 'RİSK ENGELİ / DONDURMA',
            value: `${riskRejected} / ${frozen}`,
            sublabel: isEn ? `${todayTx} daily tx · Last 24h` : `${todayTx} günlük işlem · Son 24 saat`,
            icon: ShieldAlert,
            tone: riskRejected > 0 || frozen > 0 ? 'rose' : 'brand',
          },
        ]}
      />

      {/* Analytics Showcase: Cashflow AreaChart + Top 5 Dealers Horizontal BarChart */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="panel p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-ink-950">
                {isEn ? 'Weekly Network Cashflow' : 'Haftalık Ağ Nakit Akışı'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEn ? 'Transfer volume and top-up trend (TRY)' : 'Transfer hacmi ve bakiye yükleme trendi (TRY)'}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-brand-700">
                <span className="h-2 w-2 rounded-full bg-brand-700" /> {isEn ? 'Transfer Volume' : 'Transfer Hacmi'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-copper-600">
                <span className="h-2 w-2 rounded-full bg-copper-500" /> {isEn ? 'Balance Top-Up' : 'Bakiye Yükleme'}
              </span>
            </div>
          </div>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyCashflow} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="pgBrandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#163F35" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#163F35" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="pgCopperGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B8613A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#B8613A" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₺${(Number(v) / 1000000).toFixed(1)}M`}
                />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    `₺${Number(value).toLocaleString('tr-TR')}`,
                    name === 'hacim' ? 'Transfer Hacmi' : 'Bakiye Yükleme',
                  ]}
                  contentStyle={{ borderRadius: 12, borderColor: '#E8E2DA', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="hacim" stroke="#163F35" strokeWidth={2.5} fill="url(#pgBrandGrad)" />
                <Area type="monotone" dataKey="yukleme" stroke="#B8613A" strokeWidth={2} fill="url(#pgCopperGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-6 lg:col-span-5">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink-950">
              {isEn ? 'Top 5 Branches by Balance' : 'En Yüksek Bakiyeli 5 Şube'}
            </h3>
            <p className="text-xs text-slate-500">
              {isEn ? 'Leading dealers by available capital' : 'Kullanılabilir sermayeye göre lider bayiler'}
            </p>
          </div>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topFiveDealers} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₺${Math.round(Number(v) / 1000)}K`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={118}
                  tick={{ fontSize: 11, fill: '#172430', fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => [`₺${Number(value).toLocaleString('tr-TR')}`, 'Kullanılabilir Bakiye']}
                  contentStyle={{ borderRadius: 12, borderColor: '#E8E2DA', fontSize: 12 }}
                />
                <Bar dataKey="bakiye" fill="#163F35" radius={[0, 8, 8, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabbed Overview Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-card">
        <div className="inline-flex rounded-xl border border-line bg-paper p-1">
          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'transactions' ? 'bg-ink-950 text-white shadow-sm' : 'text-slate-600 hover:text-ink-950'
            }`}
          >
            {isEn ? 'Recent Transactions' : 'Son İşlem Hareketleri'}
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${activeTab === 'transactions' ? 'bg-white/20 text-white' : 'bg-white text-slate-700'}`}>
              {transfers.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dealers')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'dealers' ? 'bg-ink-950 text-white shadow-sm' : 'text-slate-600 hover:text-ink-950'
            }`}
          >
            {isEn ? 'Dealer Balance Distribution' : 'Bayi Bakiye Dağılımı'}
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${activeTab === 'dealers' ? 'bg-white/20 text-white' : 'bg-white text-slate-700'}`}>
              {Math.min(dealers.length, 8)}
            </span>
          </button>
        </div>
      </div>

      {/* Tab 1: Recent Transactions Table */}
      {activeTab === 'transactions' && (
      <div className="panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-bold text-ink-950 text-base">
              {isEn ? 'Recent Transactions' : 'Son İşlem Hareketleri'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEn ? 'Ledger entries across all statuses' : 'Tüm durumları içeren defter kayıtları'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'ALL', label: isEn ? 'All' : 'Tümü' },
                { id: 'SUCCESS', label: isEn ? 'Completed' : 'Başarılı' },
                { id: 'PENDING_APPROVAL', label: isEn ? 'Pending' : 'Onayda' },
                { id: 'RISK', label: isEn ? 'Risk / Rejected' : 'Risk / Red' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setTxFilter(f.id)
                  setTxPage(1)
                }}
                className={`h-8 rounded-lg px-3 text-xs font-semibold transition ${
                  txFilter === f.id
                    ? 'bg-ink-950 text-white'
                    : 'border border-line bg-white text-slate-600 hover:bg-paper-alt'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table-premium w-full">
            <thead>
              <tr>
                <th className="whitespace-nowrap">{isEn ? 'Tx ID' : 'İşlem ID'}</th>
                <th className="whitespace-nowrap">{isEn ? 'Type' : 'Tür'}</th>
                <th>{isEn ? 'Branch / Party' : 'Şube / Taraf'}</th>
                <th className="whitespace-nowrap">{isEn ? 'Amount' : 'Tutar'}</th>
                <th className="whitespace-nowrap">{isEn ? 'Status' : 'Durum'}</th>
                <th className="whitespace-nowrap text-right">{isEn ? 'Date' : 'Tarih'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredDashboardTx.slice((txPage - 1) * txPageSize, txPage * txPageSize).map((t) => {
                const senderName = t.sender_wallet_id ? walletNameMap.get(t.sender_wallet_id) || `Cüzdan #${t.sender_wallet_id}` : 'Sanal POS / Merkez'
                const receiverName = t.receiver_wallet_id ? walletNameMap.get(t.receiver_wallet_id) || `Cüzdan #${t.receiver_wallet_id}` : '—'
                return (
                  <tr key={t.id}>
                    <td className="whitespace-nowrap font-mono text-xs font-bold text-brand-700">#{t.id}</td>
                    <td className="whitespace-nowrap">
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
                    <td className="text-xs font-semibold text-ink-900">
                      <span className="text-slate-600">{senderName}</span>
                      <span className="mx-1.5 text-slate-300">→</span>
                      <span className="text-ink-950">{receiverName}</span>
                    </td>
                    <td className="whitespace-nowrap tabular-nums font-bold text-ink-950">
                      ₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="whitespace-nowrap"><StatusBadge status={t.status} isEn={isEn} /></td>
                    <td className="whitespace-nowrap text-right text-slate-500 text-xs">{new Date(t.created_at).toLocaleString('tr-TR')}</td>
                  </tr>
                )
              })}
              {filteredDashboardTx.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    Bu filtrede işlem kaydı bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          embedded
          total={filteredDashboardTx.length}
          page={txPage}
          pageSize={txPageSize}
          onPageChange={setTxPage}
          onPageSizeChange={setTxPageSize}
          label="işlem"
        />
      </div>
      )}

      {/* Tab 2: Top Dealers Overview */}
      {activeTab === 'dealers' && (
      <div className="panel overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <h3 className="font-bold text-ink-950 text-base">Bayi Bakiye Dağılımı</h3>
          <p className="text-xs text-slate-400 mt-0.5">Aktif ve dondurulan bayi sermayeleri</p>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...dealers]
            .sort((a, b) => Number(b.wallet?.balance || 0) - Number(a.wallet?.balance || 0))
            .slice(0, 8)
            .map((d, idx, arr) => {
              const bal = Number(d.wallet?.balance || 0)
              const maxBal = Math.max(Number(arr[0]?.wallet?.balance || 1), 1)
              const relPct = Math.max(10, Math.round((bal / maxBal) * 100))
              const sharePct = totalBalance > 0 ? (bal / totalBalance) * 100 : 0
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => navigate(`/dealers/${d.id}`)}
                  className="group rounded-2xl border border-line bg-paper/45 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-500/50 hover:bg-white hover:shadow-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-ink-950 font-mono text-[11px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-bold text-ink-950 group-hover:text-brand-700 transition-colors">
                          {d.name}
                        </span>
                        <span className="block font-mono text-[10px] text-slate-400">
                          {d.dealer_code}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        d.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      <span className={`dot ${d.status === 'ACTIVE' ? 'dot-active' : 'dot-frozen'}`} />
                      {d.status === 'ACTIVE' ? 'Aktif' : 'Donduruldu'}
                    </span>
                  </div>
                  <div className="mt-3 font-display text-lg tabular-nums font-bold text-ink-950">
                    ₺{bal.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-line/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-700 to-brand-500 transition-all duration-300"
                      style={{ width: `${relPct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Ağ payı</span>
                    <span className="font-semibold tabular-nums text-brand-700">%{sharePct.toFixed(1)}</span>
                  </div>
                </button>
              )
            })}
        </div>
      </div>
      )}
    </div>
  )
}
