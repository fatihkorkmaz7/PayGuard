import { FormEvent, useState } from 'react'
import api from '../api/client'

export default function TopupPage() {
  const [walletId, setWalletId] = useState('')
  const [amount, setAmount] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setMsg(null); setError(null); setLoading(true)
    try {
      const key = crypto.randomUUID()
      const res = await api.post(`/wallets/${walletId}/topup`, { amount: Number(amount) }, { headers: { 'X-Idempotency-Key': key } })
      setMsg(`Bakiye yüklendi. Transfer #${res.data.id} - ${res.data.status}`)
      setAmount('')
    } catch (e: any) { setError(e?.response?.data?.detail || 'Yükleme başarısız') }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Sanal POS / Bakiye Yükleme</h1>
        <p className="text-slate-500">Demo akışında bakiye yükleme idempotent topup endpoint’i ile yapılır. Üretimde 3D Secure/POS entegrasyonu bağlanır.</p>
      </div>
      {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
      {msg && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{msg}</div>}
      <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Cüzdan ID</label><input className="w-full border rounded-lg px-3 py-2" value={walletId} onChange={(e) => setWalletId(e.target.value)} required /></div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Tutar (₺)</label><input className="w-full border rounded-lg px-3 py-2" value={amount} onChange={(e) => setAmount(e.target.value)} required /></div>
        <div className="border rounded-lg p-4 bg-slate-50 text-sm text-slate-600">3D Secure / kart formu üretim entegrasyonu için placeholder. Bu ekranda işlem idempotency-key ile güvenli şekilde gönderilir.</div>
        <button disabled={loading} className="bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white rounded-lg px-4 py-2.5 font-medium">{loading ? 'İşleniyor...' : 'Bakiye Yükle'}</button>
      </form>
    </div>
  )
}
