import { FormEvent, useEffect, useState } from 'react'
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

  const load = async () => {
    try {
      const res = await api.get('/risk-rules')
      const companyRule = res.data.find((r: RiskRule) => r.dealer_id === null) || res.data[0] || null
      setRule(companyRule)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Risk kuralları yüklenemedi')
    }
  }

  useEffect(() => { load() }, [])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!rule) return
    setError(null); setMsg(null)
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
      setMsg('Risk kuralları güncellendi.')
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Güncelleme başarısız')
    }
  }

  if (!rule) return <div>Yükleniyor...</div>

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Risk Kuralları</h1>
        <p className="text-slate-500">Velocity, limit ve maker-checker eşiklerini yönetin.</p>
      </div>
      {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
      {msg && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{msg}</div>}
      <form onSubmit={save} className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          ['max_single_amount', 'Tek İşlem Limiti'],
          ['max_daily_amount', 'Günlük Limit'],
          ['maker_checker_threshold', 'Maker-Checker Eşiği'],
          ['velocity_window_minutes', 'Velocity Penceresi (dk)'],
          ['velocity_max_tx_count', 'Pencere İçi Max İşlem'],
          ['auto_freeze_violation_limit', 'Auto-Freeze İhlal Limiti'],
        ].map(([key, label]) => (
          <label key={key} className="text-sm">
            <div className="text-slate-700 mb-1">{label}</div>
            <input
              className="w-full border rounded-lg px-3 py-2"
              value={(rule as any)[key]}
              onChange={(e) => setRule({ ...rule, [key]: e.target.value } as RiskRule)}
            />
          </label>
        ))}
        <div className="md:col-span-2">
          <button className="bg-brand-600 hover:bg-brand-700 text-white rounded-lg px-4 py-2.5 font-medium">Kaydet</button>
        </div>
      </form>
    </div>
  )
}
