import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Building2, Compass, MapPin, RotateCcw, Search, X } from 'lucide-react'
import { PUBLIC_MAP_DEALERS, type PublicMapDealer } from '../data/publicMapDealers'
import { useLanguage } from '../i18n/LanguageContext'

const TURKEY_CENTER: [number, number] = [39.0, 35.3]
const TURKEY_BOUNDS: [[number, number], [number, number]] = [
  [35.8, 26.0],
  [42.1, 44.8],
]

function createPublicPinIcon(dealer: PublicMapDealer, isSelected: boolean) {
  let bg = '#163F35' // forest green (ACTIVE)
  let ring = 'rgba(22, 63, 53, 0.24)'
  let size = isSelected ? 19 : 13

  if (dealer.is_headquarters) {
    bg = '#B8613A' // copper HQ
    ring = 'rgba(184, 97, 58, 0.34)'
    size = isSelected ? 24 : 20
  } else if (dealer.status === 'FROZEN') {
    bg = '#E11D48' // rose frozen
    ring = 'rgba(225, 29, 72, 0.28)'
  }

  const border = isSelected ? '3px solid #0C1118' : '2px solid #FFFFFF'
  const ringSize = isSelected ? 7 : 4
  const hqInner = dealer.is_headquarters
    ? `<span style="width:6px;height:6px;border-radius:9999px;background:#fff;display:block;"></span>`
    : ''

  return L.divIcon({
    className: 'pg-map-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:${border};box-shadow:0 0 0 ${ringSize}px ${ring}, 0 3px 10px rgba(12,17,24,0.28);display:flex;align-items:center;justify-content:center;transition:all 180ms ease;">${hqInner}</div>`,
  })
}

function MapFlyController({ target, resetTick }: { target: PublicMapDealer | null; resetTick: number }) {
  const map = useMap()

  useEffect(() => {
    map.fitBounds(TURKEY_BOUNDS, { padding: [6, 6] })
  }, [map])

  useEffect(() => {
    if (target) {
      map.flyTo([target.latitude, target.longitude], Math.max(map.getZoom(), 8), {
        duration: 0.75,
        easeLinearity: 0.25,
      })
    }
  }, [target, map])

  useEffect(() => {
    if (resetTick > 0) {
      map.fitBounds(TURKEY_BOUNDS, { padding: [14, 14], animate: true })
    }
  }, [resetTick, map])

  return null
}

type FilterMode = 'ALL' | 'HQ' | 'ACTIVE' | 'FROZEN'

type Props = {
  height?: number
}

export default function PublicTurkeyMap({ height = 500 }: Props) {
  const { lang } = useLanguage()
  const isEn = lang === 'en'
  const [filter, setFilter] = useState<FilterMode>('ALL')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<PublicMapDealer | null>(null)
  const [resetTick, setResetTick] = useState(0)

  const counts = useMemo(() => {
    const active = PUBLIC_MAP_DEALERS.filter((d) => d.status === 'ACTIVE').length
    const frozen = PUBLIC_MAP_DEALERS.filter((d) => d.status === 'FROZEN').length
    const hq = PUBLIC_MAP_DEALERS.filter((d) => d.is_headquarters).length
    return { all: PUBLIC_MAP_DEALERS.length, active, frozen, hq }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PUBLIC_MAP_DEALERS.filter((d) => {
      if (filter === 'HQ' && !d.is_headquarters) return false
      if (filter === 'ACTIVE' && d.status !== 'ACTIVE') return false
      if (filter === 'FROZEN' && d.status !== 'FROZEN') return false
      if (q) {
        const hay = `${d.name} ${d.city ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [filter, query])

  const handleResetView = () => {
    setSelected(null)
    setQuery('')
    setFilter('ALL')
    setResetTick((t) => t + 1)
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {/* Üst Etkileşimli Kontrol Çubuğu */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ALL', label: `${isEn ? 'All' : 'Tümü'} (${counts.all})` },
              { id: 'HQ', label: `${isEn ? 'Headquarters' : 'Genel Merkez'} (${counts.hq})` },
              { id: 'ACTIVE', label: `${isEn ? 'Active' : 'Aktif'} (${counts.active})` },
              { id: 'FROZEN', label: `${isEn ? 'Frozen' : 'Dondurulmuş'} (${counts.frozen})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-ink-950 text-white shadow-sm'
                  : 'border border-line bg-white text-slate-600 hover:bg-paper-alt hover:text-ink-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isEn ? 'Search city or branch...' : 'Şehir veya şube ara...'}
              className="h-8 w-48 rounded-lg border border-line bg-white pl-8 pr-7 text-xs text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none sm:w-56"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-ink-900"
                aria-label="Aramayı temizle"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleResetView}
            title={isEn ? 'Reset to full Turkey view' : 'Tüm Türkiye görünümüne dön'}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-paper-alt hover:text-ink-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isEn ? 'Reset' : 'Sıfırla'}</span>
          </button>
        </div>
      </div>

      {/* Harita Alanı + Yüzen Glassmorphism Bilgi Kartları */}
      <div className="relative z-0 h-[320px] w-full bg-[#eef3f7] sm:h-[440px] lg:h-[540px]">
        <MapContainer
          center={TURKEY_CENTER}
          zoom={5}
          minZoom={4}
          maxZoom={11}
          maxBounds={TURKEY_BOUNDS}
          maxBoundsViscosity={0.9}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />

          <MapFlyController target={selected} resetTick={resetTick} />

          {filtered.map((dealer) => {
            const isSelected = selected?.id === dealer.id
            return (
              <Marker
                key={dealer.id}
                position={[dealer.latitude, dealer.longitude]}
                icon={createPublicPinIcon(dealer, isSelected)}
                eventHandlers={{
                  click: () => setSelected(dealer),
                }}
              >
                <Tooltip direction="top" offset={[0, -10]} opacity={0.96}>
                  <span className="font-sans text-xs font-semibold text-ink-950">{dealer.name}</span>
                </Tooltip>
              </Marker>
            )
          })}
        </MapContainer>

        {/* Sol Alt: Seçili Şirket / Şube Kartı (Sadece Ad & Şehir, Yönlendirme Yok) */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 z-[400] sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-sm">
          {selected ? (
            <div className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-white/70 bg-white/92 p-3.5 shadow-[0_16px_40px_-14px_rgba(12,17,24,0.32)] backdrop-blur-md">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  selected.is_headquarters
                    ? 'bg-copper-500/15 text-copper-600'
                    : selected.status === 'FROZEN'
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-brand-50 text-brand-700'
                }`}
              >
                <Building2 className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      selected.is_headquarters
                        ? 'bg-copper-500/15 text-copper-700'
                        : selected.status === 'FROZEN'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {selected.is_headquarters
                      ? isEn ? 'Headquarters' : 'Genel Merkez'
                      : selected.status === 'FROZEN'
                        ? isEn ? 'Frozen' : 'Dondurulmuş'
                        : isEn ? 'Active Branch' : 'Aktif Şube'}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm font-bold text-ink-950">{selected.name}</p>
                {selected.city && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3 w-3 text-copper-500" />
                    {selected.city}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-paper hover:text-ink-900"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-white/70 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-slate-700 shadow-lg backdrop-blur-md">
              <Compass className="h-4 w-4 shrink-0 text-brand-700" />
              <span>
                {isEn
                  ? 'Click any pin on the map to view branch details.'
                  : 'Şube adını görmek için haritadaki herhangi bir noktaya tıklayın.'}
              </span>
            </div>
          )}
        </div>

        {/* Sağ Alt: Renk Göstergesi (Legend) */}
        <div className="pointer-events-none absolute bottom-4 right-4 z-[400] hidden items-center gap-3 rounded-xl border border-white/70 bg-white/90 px-3.5 py-2 text-[11px] font-semibold text-slate-700 shadow-lg backdrop-blur-md md:flex">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-copper-500" /> {isEn ? 'Headquarters' : 'Genel Merkez'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-700" /> {isEn ? 'Active Branch' : 'Aktif Şube'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> {isEn ? 'Frozen' : 'Dondurulmuş'}
          </span>
        </div>
      </div>
    </div>
  )
}
