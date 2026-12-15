import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet'
import L from 'leaflet'
import {
  ArrowLeftRight,
  Building2,
  ExternalLink,
  MapPin,
  Search,
  ShieldAlert,
  Wallet,
} from 'lucide-react'

export type MapDealer = {
  id: number
  dealer_code: string
  name: string
  region: string | null
  city: string | null
  latitude: number | null
  longitude: number | null
  is_headquarters: boolean
  status: 'ACTIVE' | 'FROZEN'
  wallet: {
    id: number
    balance: string
    reserved_balance: string
    currency: string
    status: string
  } | null
}

const TURKEY_BOUNDS: [[number, number], [number, number]] = [
  [35.5, 25.5],
  [42.5, 45.0],
]

function formatTRY(value: string | number | undefined) {
  const num = Number(value ?? 0)
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(num)
}

function createPinIcon(dealer: MapDealer, isSelected: boolean) {
  const reserved = Number(dealer.wallet?.reserved_balance ?? 0)
  let bg = '#163F35' // forest green (ACTIVE)
  let ring = 'rgba(22, 63, 53, 0.25)'
  let size = isSelected ? 18 : 13

  if (dealer.is_headquarters) {
    bg = '#B8613A' // copper HQ
    ring = 'rgba(184, 97, 58, 0.32)'
    size = isSelected ? 24 : 20
  } else if (dealer.status === 'FROZEN') {
    bg = '#E11D48' // rose frozen
    ring = 'rgba(225, 29, 72, 0.28)'
  } else if (reserved > 0) {
    bg = '#D97706' // amber reserved
    ring = 'rgba(217, 119, 6, 0.28)'
  }

  const border = isSelected ? '3px solid #0C1118' : '2px solid #FFFFFF'
  const hqInner = dealer.is_headquarters
    ? `<span style="width:6px;height:6px;border-radius:9999px;background:#fff;display:block;"></span>`
    : ''

  return L.divIcon({
    className: 'pg-map-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:${border};box-shadow:0 0 0 ${isSelected ? 6 : 4}px ${ring}, 0 2px 6px rgba(12,17,24,0.28);display:flex;align-items:center;justify-content:center;transition:transform 150ms ease;">${hqInner}</div>`,
  })
}

type Props = {
  dealers: MapDealer[]
  heightClass?: string
}

export default function TurkeyDealerMap({ dealers, heightClass = 'h-[470px]' }: Props) {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'FROZEN' | 'RESERVED'>('ALL')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(() => {
    const hq = dealers.find((d) => d.is_headquarters)
    return hq?.id ?? dealers[0]?.id ?? null
  })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return dealers.filter((d) => {
      if (d.latitude == null || d.longitude == null) return false
      if (statusFilter === 'ACTIVE' && d.status !== 'ACTIVE') return false
      if (statusFilter === 'FROZEN' && d.status !== 'FROZEN') return false
      if (statusFilter === 'RESERVED' && Number(d.wallet?.reserved_balance ?? 0) <= 0) return false
      if (q) {
        const hay = `${d.name} ${d.dealer_code} ${d.city ?? ''} ${d.region ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [dealers, statusFilter, query])

  const selected = useMemo(
    () => dealers.find((d) => d.id === selectedId) ?? filtered[0] ?? null,
    [dealers, filtered, selectedId]
  )

  return (
    <div className="rounded-2xl border border-line bg-white shadow-card overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper/70 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ALL', label: `Tümü (${dealers.length})` },
              { id: 'ACTIVE', label: 'Aktif' },
              { id: 'RESERVED', label: 'Blokeli' },
              { id: 'FROZEN', label: 'Dondurulmuş' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.id
                  ? 'bg-ink-950 text-white shadow-sm'
                  : 'bg-white text-ink-800 border border-line hover:bg-paper-alt'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Şehir veya bayi ara..."
              className="h-8 w-48 rounded-lg border border-line bg-white pl-8 pr-3 text-xs text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="hidden md:flex items-center gap-3 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-copper-500" /> Genel Merkez
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-700" /> Aktif
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-600" /> Blokeli
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Dondurulmuş
            </span>
          </div>
        </div>
      </div>

      {/* Map + Live Side Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className={`relative lg:col-span-8 ${heightClass} z-0`} style={{ minHeight: '480px' }}>
          <MapContainer
            center={[39.0, 35.2]}
            zoom={6}
            minZoom={6}
            maxZoom={11}
            maxBounds={TURKEY_BOUNDS}
            maxBoundsViscosity={1.0}
            scrollWheelZoom={true}
            style={{ height: '480px', width: '100%', background: '#F5F1EC' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            {filtered.map((dealer) => (
              <Marker
                key={dealer.id}
                position={[dealer.latitude as number, dealer.longitude as number]}
                icon={createPinIcon(dealer, selected?.id === dealer.id)}
                eventHandlers={{
                  click: () => setSelectedId(dealer.id),
                }}
              >
                <Tooltip direction="top" offset={[0, -8]} opacity={0.96}>
                  <div className="text-xs">
                    <div className="font-semibold text-ink-950">
                      {dealer.is_headquarters ? '★ ' : ''}
                      {dealer.name}
                    </div>
                    <div className="text-slate-500">
                      {dealer.city ?? dealer.region} • {formatTRY(dealer.wallet?.balance)}
                    </div>
                  </div>
                </Tooltip>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Selected Dealer Live Panel */}
        <div className="flex flex-col justify-between border-t border-line bg-paper/40 p-5 lg:col-span-4 lg:border-l lg:border-t-0">
          {selected ? (
            <>
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-copper-600">
                        {selected.dealer_code}
                      </span>
                      {selected.is_headquarters && (
                        <span className="rounded-full bg-copper-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-copper-600">
                          Genel Merkez
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-xl font-semibold text-ink-950 leading-snug">
                      {selected.name}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-copper-500" />
                      {selected.region ?? selected.city ?? 'Türkiye'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      selected.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                    }`}
                  >
                    {selected.status === 'ACTIVE' ? 'Aktif' : 'Dondurulmuş'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-line bg-white p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <Wallet className="h-3.5 w-3.5 text-brand-700" /> Kullanılabilir
                    </div>
                    <div className="mt-1.5 text-lg font-bold tabular-nums text-ink-950">
                      {formatTRY(selected.wallet?.balance)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-line bg-white p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-600" /> Bloke Tutar
                    </div>
                    <div className="mt-1.5 text-lg font-bold tabular-nums text-amber-700">
                      {formatTRY(selected.wallet?.reserved_balance)}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-line bg-white p-3.5 text-xs text-slate-600 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Şehir</span>
                    <span className="font-semibold text-ink-900">{selected.city ?? '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Koordinat</span>
                    <span className="font-mono text-[11px] text-ink-800">
                      {selected.latitude?.toFixed(3)}, {selected.longitude?.toFixed(3)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cüzdan ID</span>
                    <span className="font-mono text-[11px] text-ink-800">#{selected.wallet?.id ?? '—'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/dealers/${selected.id}`)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600"
                >
                  <Building2 className="h-4 w-4" /> Bayi Detayını Aç <ExternalLink className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/transfers/new')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-paper-alt"
                >
                  <ArrowLeftRight className="h-4 w-4 text-brand-700" /> B2B Transfer Başlat
                </button>
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              Haritadan bir bayi seçin.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
