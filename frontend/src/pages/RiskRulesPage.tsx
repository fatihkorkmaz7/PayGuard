import { FormEvent, useEffect, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Gauge,
  HelpCircle,
  Lock,
  RefreshCw,
  Save,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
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
  const [openExplain, setOpenExplain] = useState(false)

  const load = async () => {
    try {
      const res = await api.get('/risk-rules')
      const companyRule = res.data.find((r: RiskRule) => r.dealer_id === null) || res.data[0] || null
      setRule(companyRule)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Risk kuralları yüklenemedi.')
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
      setMsg('Risk kuralları ve limit eşikleri başarıyla güncellendi. Yeni transferlerde anında uygulanacaktır.')
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Kural güncellemesi başarısız oldu.')
    } finally {
      setSaving(false)
    }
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
    <div className="space-y-8 max-w-5xl">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="kicker">Güvenlik & Otonom Risk Savunması</p>
          <h1>Risk Motoru Kuralları</h1>
          <p className="subtitle">
            Hız limiti (velocity), tekil/günlük tavanlar ve otomatik cüzdan dondurma (auto-freeze) eşiklerini yönetin.
          </p>
        </div>
        <button onClick={load} className="btn-secondary shrink-0 whitespace-nowrap self-start md:self-auto text-sm py-2.5 px-4">
          <RefreshCw className="h-4 w-4" /> Değerleri Yenile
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

      {/* ══════════ ACCORDION EXPLANATION SECTION ══════════ */}
      <div className="accordion">
        <button
          type="button"
          onClick={() => setOpenExplain(!openExplain)}
          className="accordion-trigger"
          data-state={openExplain ? 'open' : 'closed'}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand-700" />
            <span className="text-sm font-bold text-ink-950">Risk Motoru ve Savunma Prensipleri Nasıl Çalışır?</span>
          </div>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </button>
        {openExplain && (
          <div className="accordion-content space-y-2.5 text-sm text-slate-600 leading-6 bg-paper-alt">
            <p>
              • <strong>Strategy Pattern:</strong> Her risk kuralı bağımsız bir algoritma olarak koşar. Kurallardan biri ihlal edilirse işlem derhal durdurulur ve <code>audit_logs</code> tablosuna kayıt düşer.
            </p>
            <p>
              • <strong>Velocity Kontrolü:</strong> Belirtilen zaman penceresinde başarılı transfer sayısını denetler. Örneğin 10 dakikada 5 işlemden fazlası denenirse sistem <code>429 Too Many Transfers</code> kodu döner.
            </p>
            <p>
              • <strong>Auto-Freeze:</strong> Belirlenen ihlal sınırını aşan cüzdanlar insan müdahalesine gerek kalmadan anında dondurulur (FROZEN).
            </p>
          </div>
        )}
      </div>

      {/* ══════════ RULES CARD GRID FORM ══════════ */}
      <form onSubmit={save} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Rule 1: Max Single */}
          <div className="panel p-5 border-l-4 border-l-brand-600">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tek İşlem Tavanı
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Shield className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Tek bir transferde gönderilebilecek azami tutar. Üzerindeki işlemler reddedilir.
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
                Günlük Kümülatif Limit
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-copper-50 text-copper-700">
                <Gauge className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Bir bayinin 24 saat içerisinde yapabileceği toplam transfer hacmi tavanı.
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
                Maker-Checker Onay Eşiği
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <Scale className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Bu tutarın üzerindeki transferler bloke edilip ikinci göz onayına düşer.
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
                Velocity Zaman Penceresi (Dakika)
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <Zap className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Hız limiti algoritmasının geriye dönük tarayacağı zaman aralığı.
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
                Pencere İçi Maksimum İşlem Adedi
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <ShieldAlert className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Zaman penceresi içinde izin verilen azami transfer adedi (Aşıldığında 429 engeli).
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
                Auto-Freeze İhlal Sayacı Sınırı
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                <Snowflake className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Ardışık kural ihlalinde cüzdanın otomatik olarak dondurulması için gereken ihlal adedi.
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
                <Save className="h-4 w-4" /> Kuralları Kaydet ve Canlıya Al
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
