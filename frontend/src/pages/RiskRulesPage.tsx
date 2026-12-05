import { FormEvent, useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Gauge,
  Save,
  Scale,
  Shield,
  ShieldAlert,
  Snowflake,
  Zap,
} from 'lucide-react'
import api from '../api/client'

type RiskRule = {
  id?: number
  max_single_amount: number
  max_daily_amount: number
  maker_checker_threshold: number
  velocity_window_minutes: number
  velocity_max_tx_count: number
  auto_freeze_violation_limit: number
}

function normalizeRule(raw: any): RiskRule {
  const src = Array.isArray(raw) ? raw[0] || {} : raw || {}
  return {
    id: src.id,
    max_single_amount: Number(src.max_single_amount) || 100000,
    max_daily_amount: Number(src.max_daily_amount) || 500000,
    maker_checker_threshold: Number(src.maker_checker_threshold) || 50000,
    velocity_window_minutes: Number(src.velocity_window_minutes) || 10,
    velocity_max_tx_count: Number(src.velocity_max_tx_count) || 5,
    auto_freeze_violation_limit: Number(src.auto_freeze_violation_limit) || 3,
  }
}

export default function RiskRulesPage() {
  const [rule, setRule] = useState<RiskRule | null>(null)
  const [initialRule, setInitialRule] = useState<RiskRule | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setError(null)
    try {
      const res = await api.get('/risk-rules')
      const normalized = normalizeRule(res.data)
      setRule(normalized)
      setInitialRule(normalized)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Risk kuralları yüklenemedi.')
    }
  }

  const isDirty =
    !!rule &&
    !!initialRule &&
    (rule.max_single_amount !== initialRule.max_single_amount ||
      rule.max_daily_amount !== initialRule.max_daily_amount ||
      rule.maker_checker_threshold !== initialRule.maker_checker_threshold ||
      rule.velocity_window_minutes !== initialRule.velocity_window_minutes ||
      rule.velocity_max_tx_count !== initialRule.velocity_max_tx_count ||
      rule.auto_freeze_violation_limit !== initialRule.auto_freeze_violation_limit)

  useEffect(() => {
    void load()
  }, [])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!rule) return
    setMsg(null)
    setError(null)
    setSaving(true)
    try {
      await api.put('/risk-rules', {
        max_single_amount: rule.max_single_amount,
        max_daily_amount: rule.max_daily_amount,
        maker_checker_threshold: rule.maker_checker_threshold,
        velocity_window_minutes: rule.velocity_window_minutes,
        velocity_max_tx_count: rule.velocity_max_tx_count,
        auto_freeze_violation_limit: rule.auto_freeze_violation_limit,
      })
      setMsg('Risk kuralları güncellendi ve yeni işlemlerde aktif edildi.')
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
        <button type="button" onClick={load} className="mt-3 text-sm font-semibold text-rose-800 underline underline-offset-2">
          Yeniden dene
        </button>
      </div>
    )
  }

  if (!rule) {
    return (
      <div className="p-8 text-center text-slate-400">
        <div className="mx-auto mb-2 h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        <span className="text-sm">Risk kuralları yükleniyor...</span>
      </div>
    )
  }

  return (
    <form onSubmit={save} className="space-y-6">
      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="text-sm leading-relaxed">{error}</div>
        </div>
      )}

      {msg && (
        <div className="alert-ok">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div className="text-sm font-semibold leading-relaxed">{msg}</div>
        </div>
      )}

      {/* Block 1: Amount & Approval Limits */}
      <div className="panel overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line bg-paper/60 px-6 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-700 text-white">
            <Shield className="h-4 w-4" />
          </span>
          <h2 className="text-base font-bold text-ink-950">Tutar ve Onay Limitleri</h2>
        </div>

        <div className="divide-y divide-line">
          {/* Row 1 */}
          <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-200/70">
                <Shield className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[15px] font-bold text-ink-950">İşlem Başına Üst Limit</div>
                <p className="mt-0.5 text-sm text-slate-500">Tek transfer için izin verilen en yüksek tutar</p>
              </div>
            </div>
            <select
              className="field sm:w-60 py-2.5 text-base font-bold tabular-nums cursor-pointer"
              value={rule.max_single_amount}
              onChange={(e) => setRule({ ...rule, max_single_amount: Number(e.target.value) })}
            >
              {Array.from(new Set([25000, 50000, 75000, 100000, 150000, 250000, 500000, rule.max_single_amount]))
                .sort((a, b) => a - b)
                .map((val) => (
                  <option key={val} value={val}>
                    ₺{val.toLocaleString('tr-TR')}
                  </option>
                ))}
            </select>
          </div>

          {/* Row 2 */}
          <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-copper-500/10 text-copper-600 ring-1 ring-copper-500/20">
                <Gauge className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[15px] font-bold text-ink-950">Günlük Toplam Limit</div>
                <p className="mt-0.5 text-sm text-slate-500">Bir bayinin bir günde gönderebileceği kümülatif tutar</p>
              </div>
            </div>
            <select
              className="field sm:w-60 py-2.5 text-base font-bold tabular-nums cursor-pointer"
              value={rule.max_daily_amount}
              onChange={(e) => setRule({ ...rule, max_daily_amount: Number(e.target.value) })}
            >
              {Array.from(new Set([100000, 200000, 250000, 300000, 500000, 750000, 1000000, 2000000, rule.max_daily_amount]))
                .sort((a, b) => a - b)
                .map((val) => (
                  <option key={val} value={val}>
                    ₺{val.toLocaleString('tr-TR')}
                  </option>
                ))}
            </select>
          </div>

          {/* Row 3 */}
          <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200/80">
                <Scale className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[15px] font-bold text-ink-950">Çift Onay (Maker–Checker) Eşiği</div>
                <p className="mt-0.5 text-sm text-slate-500">Üzerindeki transferler ikinci yetkili onayına düşer</p>
              </div>
            </div>
            <select
              className="field sm:w-60 py-2.5 text-base font-bold tabular-nums cursor-pointer"
              value={rule.maker_checker_threshold}
              onChange={(e) => setRule({ ...rule, maker_checker_threshold: Number(e.target.value) })}
            >
              {Array.from(new Set([10000, 20000, 25000, 50000, 75000, 100000, 150000, rule.maker_checker_threshold]))
                .sort((a, b) => a - b)
                .map((val) => (
                  <option key={val} value={val}>
                    ₺{val.toLocaleString('tr-TR')}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Block 2: Velocity & Fraud Protection */}
      <div className="panel overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line bg-paper/60 px-6 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-950 text-white">
            <ShieldAlert className="h-4 w-4 text-copper-400" />
          </span>
          <h2 className="text-base font-bold text-ink-950">Hız ve Otomatik Koruma (Fraud Motoru)</h2>
        </div>

        <div className="divide-y divide-line">
          {/* Row 4 */}
          <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-200/80">
                <Zap className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[15px] font-bold text-ink-950">İşlem Sayım Aralığı (Velocity Penceresi)</div>
                <p className="mt-0.5 text-sm text-slate-500">Ardışık işlem sıklığının izlendiği zaman dilimi</p>
              </div>
            </div>
            <select
              className="field sm:w-60 py-2.5 text-base font-bold tabular-nums cursor-pointer"
              value={rule.velocity_window_minutes}
              onChange={(e) => setRule({ ...rule, velocity_window_minutes: Number(e.target.value) })}
            >
              {Array.from(new Set([5, 10, 15, 30, 60, rule.velocity_window_minutes]))
                .sort((a, b) => a - b)
                .map((val) => (
                  <option key={val} value={val}>
                    {val} dakika
                  </option>
                ))}
            </select>
          </div>

          {/* Row 5 */}
          <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-200/70">
                <ShieldAlert className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[15px] font-bold text-ink-950">Süre İçindeki İşlem Sınırı</div>
                <p className="mt-0.5 text-sm text-slate-500">Belirlenen sürede izin verilen en yüksek transfer adedi</p>
              </div>
            </div>
            <select
              className="field sm:w-60 py-2.5 text-base font-bold tabular-nums cursor-pointer"
              value={rule.velocity_max_tx_count}
              onChange={(e) => setRule({ ...rule, velocity_max_tx_count: Number(e.target.value) })}
            >
              {Array.from(new Set([2, 3, 5, 8, 10, 15, rule.velocity_max_tx_count]))
                .sort((a, b) => a - b)
                .map((val) => (
                  <option key={val} value={val}>
                    Maks. {val} işlem
                  </option>
                ))}
            </select>
          </div>

          {/* Row 6 */}
          <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80">
                <Snowflake className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[15px] font-bold text-ink-950">Otomatik Dondurma (Auto-Freeze) Eşiği</div>
                <p className="mt-0.5 text-sm text-slate-500">Bu sayıda ardışık ihlalde bayi cüzdanı otomatik dondurulur</p>
              </div>
            </div>
            <select
              className="field sm:w-60 py-2.5 text-base font-bold tabular-nums cursor-pointer"
              value={rule.auto_freeze_violation_limit}
              onChange={(e) => setRule({ ...rule, auto_freeze_violation_limit: Number(e.target.value) })}
            >
              {Array.from(new Set([2, 3, 4, 5, rule.auto_freeze_violation_limit]))
                .sort((a, b) => a - b)
                .map((val) => (
                  <option key={val} value={val}>
                    {val} ardışık ihlal
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex items-center justify-end gap-3">
        {isDirty && (
          <span className="text-xs font-semibold text-copper-600">
            Kaydedilmemiş değişiklik var
          </span>
        )}
        <button
          type="submit"
          disabled={!isDirty || saving}
          className={`inline-flex items-center gap-2 rounded-xl px-8 py-3 text-sm font-semibold transition-all ${
            isDirty
              ? 'bg-brand-700 text-white shadow-md ring-2 ring-brand-500/25 hover:bg-brand-600'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Save className="h-4 w-4" />
          {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
        </button>
      </div>
    </form>
  )
}
