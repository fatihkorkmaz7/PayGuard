import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  Building2,
  FileCheck2,
  Landmark,
  MapPin,
  ShieldAlert,
  Wallet,
} from 'lucide-react'
import api from '../api/client'
import TurkeyDealerMap, { type MapDealer } from '../components/TurkeyDealerMap'

function formatTRY(value: number) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function CompanyCommandPage() {
  const navigate = useNavigate()
  const [dealers, setDealers] = useState<MapDealer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .get<MapDealer[]>('/dealers')
      .then((res) => {
        if (active) setDealers(res.data)
      })
      .catch(() => {
        if (active) setError('Şirket ve bayi ağı verileri yüklenemedi.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const stats = useMemo(() => {
    const totalBalance = dealers.reduce((acc, d) => acc + Number(d.wallet?.balance ?? 0), 0)
    const totalReserved = dealers.reduce((acc, d) => acc + Number(d.wallet?.reserved_balance ?? 0), 0)
    const activeCount = dealers.filter((d) => d.status === 'ACTIVE').length
    const frozenCount = dealers.filter((d) => d.status === 'FROZEN').length
    const cityMap = new Map<string, { count: number; balance: number }>()
    for (const d of dealers) {
      const c = d.city ?? 'Diğer'
      const cur = cityMap.get(c) ?? { count: 0, balance: 0 }
      cur.count += 1
      cur.balance += Number(d.wallet?.balance ?? 0)
      cityMap.set(c, cur)
    }
    const topCities = Array.from(cityMap.entries())
      .map(([city, info]) => ({ city, ...info }))
      .sort((a, b) => b.balance - a.balance)
      .slice(0, 6)

    return {
      totalBalance,
      totalReserved,
      activeCount,
      frozenCount,
      cityCount: cityMap.size,
      topCities,
    }
  }, [dealers])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-2xl border border-line bg-white" />
        <div className="h-[470px] animate-pulse rounded-2xl border border-line bg-white" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-medium text-rose-700">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Brand / Company Identity Banner */}
      <section className="rounded-2xl border border-line bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink-950 text-white shadow-sm">
              <Landmark className="h-6 w-6 text-copper-400" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-copper-500/15 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-copper-600">
                  MEGA
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Kurumsal Ana Marka • Aktif
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-semibold text-ink-950">
                MegaGross Perakende A.Ş.
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Türkiye genelinde {stats.cityCount} farklı şehirde {dealers.length} bağlı şube ve merkezi cüzdan ağı
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/transfers/new')}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-600"
            >
              <ArrowLeftRight className="h-4 w-4" /> Yeni Transfer
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink-900 transition hover:bg-paper-alt"
            >
              <FileCheck2 className="h-4 w-4 text-brand-700" /> Mutabakat & Rapor
            </button>
            <button
              type="button"
              onClick={() => navigate('/risk-rules')}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink-900 transition hover:bg-paper-alt"
            >
              <ShieldAlert className="h-4 w-4 text-copper-600" /> Risk Kuralları
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-paper/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Wallet className="h-4 w-4 text-brand-700" /> Toplam Kullanılabilir Likidite
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums text-ink-950">
              {formatTRY(stats.totalBalance)}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-paper/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <ShieldAlert className="h-4 w-4 text-amber-600" /> Onayda Bloke Tutar
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums text-amber-700">
              {formatTRY(stats.totalReserved)}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-paper/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Building2 className="h-4 w-4 text-emerald-600" /> Şube Durumu
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tabular-nums text-ink-950">{stats.activeCount} Aktif</span>
              <span className="text-xs font-semibold text-rose-600">/ {stats.frozenCount} Dondurulmuş</span>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-paper/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <MapPin className="h-4 w-4 text-copper-600" /> Coğrafi Kapsam
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums text-ink-950">
              {stats.cityCount} Şehir
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Turkey Dealer Network Map */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink-950">
              Türkiye Bayi Ağı Haritası
            </h2>
            <p className="text-xs text-slate-500">
              Ana marka genel merkezi ve bağlı bayilerin canlı bakiye ve durum haritası (pinlere tıklayarak yönetebilirsiniz)
            </p>
          </div>
        </div>
        <TurkeyDealerMap dealers={dealers} />
      </section>

      {/* Top Cities Liquidity Summary */}
      <section className="rounded-2xl border border-line bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-ink-950">
          En Yüksek Likiditeli Şehirler
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stats.topCities.map((item) => (
            <div
              key={item.city}
              className="flex items-center justify-between rounded-xl border border-line bg-paper/50 px-4 py-3"
            >
              <div>
                <div className="font-semibold text-ink-950">{item.city}</div>
                <div className="text-xs text-slate-500">{item.count} bayi</div>
              </div>
              <div className="text-right font-bold tabular-nums text-brand-700">
                {formatTRY(item.balance)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
