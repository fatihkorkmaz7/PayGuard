import React from 'react'
import { Check } from 'lucide-react'

export interface PageHeroStat {
  value: string
  label: string
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#172430]/15 bg-[#DCEBFE]/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#172430]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#0284C7]" />
      {children}
    </span>
  )
}

export function PageHero({
  title,
  desc,
  stats,
}: {
  eyebrow?: string
  title: string
  desc: string
  stats?: PageHeroStat[]
}) {
  return (
    <section
      className="relative overflow-hidden border-b border-[#172430]/10 bg-[#EDF4FF] bg-cover bg-center py-14 lg:py-20"
      style={{ backgroundImage: "url('/backgrounds/public-backdrop.svg')" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#EDF4FF]/90"
      />
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#0C1118] sm:text-4xl lg:text-[2.95rem]">
            {title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15.5px] leading-7 text-[#334155] sm:text-[16.5px]">
            {desc}
          </p>
        </div>

        {stats && stats.length > 0 && (
          <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            {stats.map((st, idx) => (
              <div
                key={st.label}
                className="flex flex-col items-center rounded-2xl border border-[#172430]/12 bg-[#F4F8FF]/85 px-5 py-5 text-center shadow-[0_6px_20px_-8px_rgba(12,17,24,0.10)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#1E40AF]/25 hover:bg-[#F4F8FF]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DCEBFE] font-mono text-[11px] font-bold text-[#1E40AF]">
                  0{idx + 1}
                </span>
                <strong className="mt-3 block font-sans text-xl font-bold tracking-tight text-[#0C1118] tabular-nums sm:text-2xl">
                  {st.value}
                </strong>
                <span className="mt-1 block text-xs font-medium leading-5 text-[#475569]">
                  {st.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export function SectionHeading({
  title,
  desc,
}: {
  eyebrow?: string
  title: string
  desc: string
}) {
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center">
      <h2 className="font-display text-2xl font-medium leading-[1.16] tracking-[-0.02em] text-slate-950 sm:text-3xl lg:text-[2.25rem]">
        {title}
      </h2>
      <p className="mx-auto mt-3.5 max-w-2xl text-[15.5px] leading-7 text-slate-600">{desc}</p>
    </div>
  )
}

export function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-sm leading-6 text-slate-700">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#172430]/15 bg-[#DCEBFE] text-[#1E40AF]">
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}
