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
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₺</span>
              <input
                type="number"
                className="field pl-8 font-bold tabular-nums text-base"
                value={rule.max_single_amount}
                onChange={(e) => setRule({ ...rule, max_single_amount: e.target.value })}
                required
              />
            </div>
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
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₺</span>
              <input
                type="number"
                className="field pl-8 font-bold tabular-nums text-base"
                value={rule.max_daily_amount}
                onChange={(e) => setRule({ ...rule, max_daily_amount: e.target.value })}
                required
              />
            </div>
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
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₺</span>
              <input
                type="number"
                className="field pl-8 font-bold tabular-nums text-base"
                value={rule.maker_checker_threshold}
                onChange={(e) => setRule({ ...rule, maker_checker_threshold: e.target.value })}
                required
              />
            </div>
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
            <input
              type="number"
              className="field font-bold tabular-nums text-base"
              value={rule.velocity_window_minutes}
              onChange={(e) => setRule({ ...rule, velocity_window_minutes: Number(e.target.value) })}
              required
            />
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
            <input
              type="number"
              className="field font-bold tabular-nums text-base"
              value={rule.velocity_max_tx_count}
              onChange={(e) => setRule({ ...rule, velocity_max_tx_count: Number(e.target.value) })}
              required
            />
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
            <input
              type="number"
              className="field font-bold tabular-nums text-base"
              value={rule.auto_freeze_violation_limit}
              onChange={(e) => setRule({ ...rule, auto_freeze_violation_limit: Number(e.target.value) })}
              required
            />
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
