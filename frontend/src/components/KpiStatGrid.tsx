import type { ComponentType } from 'react'

export type KpiTone = 'ink' | 'brand' | 'copper' | 'rose' | 'amber'

export type KpiStatItem = {
  label: string
  value: string | number
  sublabel: string
  icon: ComponentType<{ className?: string }>
  tone?: KpiTone
}

const valueColor: Record<KpiTone, string> = {
  ink: 'text-ink-950',
  brand: 'text-brand-700',
  copper: 'text-copper-600',
  amber: 'text-amber-700',
  rose: 'text-rose-600',
}

const iconColor: Record<KpiTone, string> = {
  ink: 'text-brand-700',
  brand: 'text-brand-700',
  copper: 'text-copper-600',
  amber: 'text-amber-600',
  rose: 'text-rose-600',
}

const sublabelColor: Record<KpiTone, string> = {
  ink: 'text-slate-500',
  brand: 'text-brand-700 font-semibold',
  copper: 'text-slate-500',
  amber: 'text-slate-500',
  rose: 'text-slate-500',
}

export default function KpiStatGrid({ items }: { items: KpiStatItem[] }) {
  const cols =
    items.length === 3
      ? 'grid-cols-1 gap-4 sm:grid-cols-3'
      : 'grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'

  return (
    <div className={`grid ${cols}`}>
      {items.map((item) => {
        const Icon = item.icon
        const tone = item.tone ?? 'ink'
        return (
          <div
            key={item.label}
            className="rounded-2xl border border-line bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                {item.label}
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-paper text-brand-700 ring-1 ring-line/80">
                <Icon className={`h-4 w-4 ${iconColor[tone]}`} />
              </span>
            </div>
            <div className={`mt-3 font-display text-2xl font-bold tabular-nums tracking-tight sm:text-[28px] ${valueColor[tone]}`}>
              {item.value}
            </div>
            <p className={`mt-1.5 text-xs ${sublabelColor[tone]}`}>{item.sublabel}</p>
          </div>
        )
      })}
    </div>
  )
}
