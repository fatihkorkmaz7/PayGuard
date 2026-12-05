import { FormEvent, useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Gauge,
  RefreshCw,
  Save,
  Scale,
  Shield,
  ShieldAlert,
  Snowflake,
  Zap,
} from 'lucide-react'
import api from '../api/client'

type RiskRule = {
  id: number
  company_id: number
  dealer_id: number | null
  max_single_amount: string
  max_daily_amount: string
  maker_checker_threshold: string
  velocity_window_minutes: number
  velocity_max_tx_count: number
  auto_freeze_violation_limit: number
}

export default function RiskRulesPage() {
  const [rule, setRule] = useState<RiskRule | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setError(null)
    try {
      const res = await api.get('/risk-rules')
      const companyRule = res.data.find((r: RiskRule) => r.dealer_id === null) || res.data[0] || null
      setRule(companyRule)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Kurallar yüklenemedi. Bağlantıyı kontrol edip yeniden deneyin.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!rule) return
    setError(null)
    setMsg(null)
    setSaving(true)
    try {
      await api.put('/risk-rules', {
        dealer_id: rule.dealer_id,
        max_single_amount: Number(rule.max_single_amount),
        max_daily_amount: Number(rule.max_daily_amount),
        maker_checker_threshold: Number(rule.maker_checker_threshold),
        velocity_window_minutes: Number(rule.velocity_window_minutes),
        velocity_max_tx_count: Number(rule.velocity_max_tx_count),
        auto_freeze_violation_limit: Number(rule.auto_freeze_violation_limit),
      })
      setMsg('Kurallar güncellendi. Yeni işlemlerde uygulanacaktır.')
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Kural güncellemesi başarısız oldu.')
    } finally {
      setSaving(false)
    }
  }

  if (!rule && error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5" role="alert">
        <p className="text-sm font-semibold text-rose-800">{error}</p>
        <button type="button" onClick={load} className="mt-3 text-sm font-semibold text-rose-800 underline underline-offset-2">Yeniden dene</button>
      </div>
    )
  }

  if (!rule) {
    return (
      <div className="p-8 text-center text-slate-400">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent mx-auto mb-2" />
        <span className="text-xs">Risk kuralları yükleniyor...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="kicker">İşlem Güvenliği</p>
          <h1>Risk Kuralları</h1>
          <p className="subtitle">Transfer limitlerini ve otomatik koruma eşiklerini yönetin.</p>
        </div>
        <button onClick={load} className="btn-secondary shrink-0 whitespace-nowrap self-start md:self-auto text-sm py-2.5 px-4">
          <RefreshCw className="h-4 w-4" /> Yenile
        </button>
      </div>

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
          <div className="text-xs leading-relaxed">{error}</div>
        </div>
      )}

      {msg && (
        <div className="alert-ok">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
          <div className="text-xs font-semibold leading-relaxed">{msg}</div>
        </div>
      )}

      {/* Hazır Politika Şablonları + Canlı İnsan Dili Özet */}
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-copper-600">Hazır Politika Profilleri</p>
            <p className="text-xs text-slate-500">Tek tıkla şablon yükleyip aşağıdan kaydedebilirsiniz.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              {
                label: 'Dengeli Kurumsal',
                vals: { max_single_amount: '100000', max_daily_amount: '500000', maker_checker_threshold: '50000', velocity_window_minutes: 10, velocity_max_tx_count: 5, auto_freeze_violation_limit: 3 },
              },
              {
                label: 'Sıkı Güvenlik',
                vals: { max_single_amount: '50000', max_daily_amount: '200000', maker_checker_threshold: '20000', velocity_window_minutes: 10, velocity_max_tx_count: 3, auto_freeze_violation_limit: 2 },
              },
              {
                label: 'Yoğun Sezon',
                vals: { max_single_amount: '250000', max_daily_amount: '1000000', maker_checker_threshold: '100000', velocity_window_minutes: 10, velocity_max_tx_count: 8, auto_freeze_violation_limit: 4 },
              },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setRule((r) => (r ? { ...r, ...preset.vals } : r))}
                className="rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink-900 transition hover:border-brand-500 hover:bg-brand-50"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-paper/70 px-4 py-3 text-xs leading-relaxed text-ink-800">
          <strong>Canlı Özet:</strong> Bu kurallarla <strong>₺{Number(rule.maker_checker_threshold).toLocaleString('tr-TR')}</strong> üzeri transferler otomatik <strong>Onay Masasına</strong> düşer; <strong>₺{Number(rule.max_single_amount).toLocaleString('tr-TR')}</strong> üzeri tekil talepler reddedilir; son <strong>{rule.velocity_window_minutes} dakikada {Number(rule.velocity_max_tx_count) + 1}. işlem</strong> <code>429</code> ile engellenir ve <strong>{rule.auto_freeze_violation_limit} ardışık ihlalde</strong> cüzdan otomatik dondurulur.
        </div>
      </div>

      <p className="rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-slate-600">
        Kaydedilen eşikler yeni transferlerde uygulanır.
      </p>

      {/* ══════════ RULES CARD GRID FORM ══════════ */}
      <form onSubmit={save} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {/* Rule 1: Max Single */}
          <div className="panel p-5 border-l-4 border-l-brand-600">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                İşlem başına üst limit
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Shield className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Tek transfer için izin verilen en yüksek tutar.
            </p>
            <select
              className="field font-bold tabular-nums text-base cursor-pointer"
              value={String(Number(rule.max_single_amount))}
              onChange={(e) => setRule({ ...rule, max_single_amount: e.target.value })}
            >
              {Array.from(new Set([25000, 50000, 75000, 100000, 150000, 250000, 500000, Number(rule.max_single_amount)])).sort((a, b) => a - b).map((val) => (
                <option key={val} value={String(val)}>
                  ₺{val.toLocaleString('tr-TR')}
                </option>
              ))}
            </select>
          </div>

          {/* Rule 2: Max Daily */}
          <div className="panel p-5 border-l-4 border-l-copper-500">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Günlük toplam limit
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-copper-50 text-copper-700">
                <Gauge className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Bir bayinin bir günde gönderebileceği toplam tutar.
            </p>
            <select
              className="field font-bold tabular-nums text-base cursor-pointer"
              value={String(Number(rule.max_daily_amount))}
              onChange={(e) => setRule({ ...rule, max_daily_amount: e.target.value })}
            >
              {Array.from(new Set([100000, 200000, 300000, 500000, 750000, 1000000, 2000000, Number(rule.max_daily_amount)])).sort((a, b) => a - b).map((val) => (
                <option key={val} value={String(val)}>
                  ₺{val.toLocaleString('tr-TR')}
                </option>
              ))}
            </select>
          </div>

          {/* Rule 3: Maker-Checker */}
          <div className="panel p-5 border-l-4 border-l-amber-500">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Çift onay eşiği
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <Scale className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Üzerindeki transferler ikinci yetkilinin onayına gönderilir.
            </p>
            <select
              className="field font-bold tabular-nums text-base cursor-pointer"
              value={String(Number(rule.maker_checker_threshold))}
              onChange={(e) => setRule({ ...rule, maker_checker_threshold: e.target.value })}
            >
              {Array.from(new Set([10000, 20000, 25000, 50000, 75000, 100000, 150000, Number(rule.maker_checker_threshold)])).sort((a, b) => a - b).map((val) => (
                <option key={val} value={String(val)}>
                  ₺{val.toLocaleString('tr-TR')}
                </option>
              ))}
            </select>
          </div>

          {/* Rule 4: Velocity Window */}
          <div className="panel p-5 border-l-4 border-l-sky-500">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                İşlem sayım aralığı · dakika
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <Zap className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              İşlem sıklığının kontrol edildiği süre.
            </p>
            <select
              className="field font-bold tabular-nums text-base cursor-pointer"
              value={rule.velocity_window_minutes}
              onChange={(e) => setRule({ ...rule, velocity_window_minutes: Number(e.target.value) })}
            >
              {Array.from(new Set([5, 10, 15, 30, 60, rule.velocity_window_minutes])).sort((a, b) => a - b).map((val) => (
                <option key={val} value={val}>
                  {val} dakika
                </option>
              ))}
            </select>
          </div>

          {/* Rule 5: Velocity Max TX */}
          <div className="panel p-5 border-l-4 border-l-brand-700">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Süre içindeki işlem sınırı
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <ShieldAlert className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Belirlenen sürede izin verilen en yüksek işlem sayısı.
            </p>
            <select
              className="field font-bold tabular-nums text-base cursor-pointer"
              value={rule.velocity_max_tx_count}
              onChange={(e) => setRule({ ...rule, velocity_max_tx_count: Number(e.target.value) })}
            >
              {Array.from(new Set([2, 3, 5, 8, 10, 15, rule.velocity_max_tx_count])).sort((a, b) => a - b).map((val) => (
                <option key={val} value={val}>
                  Maks. {val} işlem
                </option>
              ))}
            </select>
          </div>

          {/* Rule 6: Auto-Freeze Limit */}
          <div className="panel p-5 border-l-4 border-l-rose-500">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Otomatik dondurma eşiği
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                <Snowflake className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Bu sayıda ihlal oluştuğunda cüzdan dondurulur.
            </p>
            <select
              className="field font-bold tabular-nums text-base cursor-pointer"
              value={rule.auto_freeze_violation_limit}
              onChange={(e) => setRule({ ...rule, auto_freeze_violation_limit: Number(e.target.value) })}
            >
              {Array.from(new Set([2, 3, 4, 5, rule.auto_freeze_violation_limit])).sort((a, b) => a - b).map((val) => (
                <option key={val} value={val}>
                  {val} ardışık ihlal
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary text-sm font-semibold px-8 py-3.5"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Kaydediliyor...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="h-4 w-4" /> Değişiklikleri kaydet
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
