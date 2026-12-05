import { useEffect, useMemo, useState } from 'react'
import {
  Building2,
  Landmark,
  MapPin,
  ShieldAlert,
  Wallet,
} from 'lucide-react'
import api from '../api/client'
import KpiStatGrid from '../components/KpiStatGrid'
import TurkeyDealerMap, { type MapDealer } from '../components/TurkeyDealerMap'

function formatTRY(value: number) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function CompanyCommandPage() {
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
      maxCityBalance: topCities[0]?.balance || 1,
    }
  }, [dealers])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl border border-line bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-white" />
          ))}
        </div>
        <div className="h-[480px] animate-pulse rounded-2xl border border-line bg-white" />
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
      {/* Brand Identity Banner (consistent with DealerDetailPage) */}
      <section className="panel flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink-950 text-white shadow-sm">
            <Landmark className="h-6 w-6 text-copper-400" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink-950 truncate">
                MegaGross Perakende A.Ş.
              </h2>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="rounded-md border border-line bg-paper px-2 py-0.5 font-mono font-bold text-copper-600">
                MEGA
              </span>
              <span className="text-slate-300">•</span>
              <span className="font-medium text-ink-800">{stats.cityCount} Şehir</span>
              <span className="text-slate-300">•</span>
              <span className="font-medium text-ink-800">{dealers.length} Bağlı Şube</span>
            </div>
          </div>
        </div>
      </section>

      {/* Independent 4-Card KPI Strip */}
      <KpiStatGrid
        items={[
          {
            label: 'TOPLAM KULLANILABİLİR',
            value: formatTRY(stats.totalBalance),
            sublabel: 'Ağ Kullanılabilir Bakiye',
            icon: Wallet,
            tone: 'ink',
          },
          {
            label: 'BLOKE BAKİYE',
            value: formatTRY(stats.totalReserved),
            sublabel: 'Onay Masasında',
            icon: ShieldAlert,
            tone: 'copper',
          },
          {
            label: 'AKTİF / DONDURULAN',
            value: `${stats.activeCount} / ${stats.frozenCount}`,
            sublabel: `${dealers.length} kayıtlı şube içinde`,
            icon: Building2,
            tone: stats.frozenCount > 0 ? 'rose' : 'brand',
          },
          {
            label: 'COĞRAFİ KAPSAM',
            value: `${stats.cityCount} Şehir`,
            sublabel: 'Türkiye genelinde dağılım',
            icon: MapPin,
            tone: 'ink',
          },
        ]}
      />

      {/* Interactive Turkey Dealer Network Map */}
      <TurkeyDealerMap dealers={dealers} />

      {/* Top Cities Balance Distribution */}
      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-line bg-paper/50 px-6 py-4">
          <h3 className="text-base font-bold text-ink-950">Şehir Bazlı Bakiye Dağılımı</h3>
          <span className="text-xs font-medium text-slate-500">En yüksek {stats.topCities.length} şehir</span>
        </div>
        <div className="grid grid-cols-1 gap-3.5 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.topCities.map((item, idx) => {
            const pct = Math.max(12, Math.round((item.balance / stats.maxCityBalance) * 100))
            return (
              <div
                key={item.city}
                className="rounded-xl border border-line bg-paper/40 p-4 transition hover:border-brand-500/40 hover:bg-white"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-ink-950 font-mono text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-ink-950">{item.city}</div>
                      <div className="text-xs text-slate-500">{item.count} bayi</div>
                    </div>
                  </div>
                  <div className="text-right text-sm font-bold tabular-nums text-brand-700">
                    {formatTRY(item.balance)}
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line/70">
                  <div
                    className="h-full rounded-full bg-brand-700 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
