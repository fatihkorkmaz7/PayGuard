import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

export const PAGE_SIZE_OPTIONS = [25, 50, 75, 100] as const

const EN_LABEL_MAP: Record<string, string> = {
  kayıt: 'records',
  işlem: 'transactions',
  bayi: 'dealers',
  talep: 'requests',
  log: 'logs',
}

type Props = {
  total: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  label?: string
  embedded?: boolean
}

export default function TablePagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  label = 'kayıt',
  embedded = false,
}: Props) {
  const { lang } = useLanguage()
  const isEn = lang === 'en'
  const displayLabel = isEn ? (EN_LABEL_MAP[label.toLowerCase()] ?? label) : label
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = total === 0 ? 0 : (safePage - 1) * pageSize + 1
  const end = Math.min(total, safePage * pageSize)

  return (
    <div
      className={
        embedded
          ? 'flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/45 px-5 py-2.5 text-xs'
          : 'flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-paper/60 px-4 py-2.5 text-xs'
      }
    >
      <div className="flex items-center gap-2 text-slate-600">
        <span>{isEn ? 'Per page:' : 'Sayfa başına:'}</span>
        <select
          value={pageSize}
          onChange={(e) => {
            onPageSizeChange(Number(e.target.value))
            onPageChange(1)
          }}
          className="h-8 rounded-lg border border-line bg-white px-2.5 font-semibold text-ink-950 focus:border-brand-500 focus:outline-none cursor-pointer"
          aria-label={isEn ? 'Items per page' : 'Sayfa başına kayıt sayısı'}
        >
          {PAGE_SIZE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <span className="ml-1 tabular-nums text-slate-500">
          {start}–{end} / <strong className="text-ink-950">{total}</strong> {displayLabel}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 font-semibold text-ink-800 transition hover:bg-paper-alt disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> {isEn ? 'Previous' : 'Önceki'}
        </button>
        <span className="px-2 font-semibold tabular-nums text-ink-900">
          {safePage} / {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 font-semibold text-ink-800 transition hover:bg-paper-alt disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isEn ? 'Next' : 'Sonraki'} <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
