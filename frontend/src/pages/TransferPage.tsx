import { FormEvent, useEffect, useMemo, useState } from 'react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'

type Wallet = { id: number; dealer_id: number | null; balance: string; reserved_balance: string; status: string }
type Dealer = { id: number; name: string; wallet?: Wallet }
type Whitelist = { id: number; target_wallet_id: number; alias_name: string; is_active: boolean }

export default function TransferPage() {
  const { user } = useAuth()
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [whitelist, setWhitelist] = useState<Whitelist[]>([])
  const [receiverWalletId, setReceiverWalletId] = useState('')
  const [amount, setAmount] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const myDealer = useMemo(() => dealers.find((d) => d.id === user?.dealer_id) || null, [dealers, user])
  const myWallet = myDealer?.wallet || null

  useEffect(() => {
    const load = async () => {
      try {
        const dRes = await api.get('/dealers')
        setDealers(dRes.data)
        if (user?.dealer_id) {
          const wl = await api.get(`/dealers/${user.dealer_id}/whitelist`)
          setWhitelist(wl.data.filter((w: Whitelist) => w.is_active))
        }
      } catch (e: any) {
        setError(e?.response?.data?.detail || 'Veriler yüklenemedi')
      }
    }
    load()
  }, [user])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null); setMsg(null)
    setSubmitting(true)
    try {
      const key = crypto.randomUUID()
      const res = await api.post('/transfers', { receiver_wallet_id: Number(receiverWalletId), amount: Number(amount) }, { headers: { 'X-Idempotency-Key': key } })
      setMsg(`Transfer durumu: ${res.data.status} (ID: ${res.data.id})`)
      setAmount('')
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Transfer başarısız')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">B2B Transfer</h1>
        <p className="text-slate-500">Whitelist kontrollü, idempotent ve risk kurallı transfer.</p>
      </div>
      {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
      {msg && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{msg}</div>}

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="text-sm text-slate-500 mb-4">
          Gönderen Cüzdan: <span className="font-medium text-slate-800">{myWallet ? `#${myWallet.id} — ₺${Number(myWallet.balance).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}` : 'Bayi cüzdanı bulunamadı'}</span>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Alıcı (Whitelist)</label>
            <select className="w-full border rounded-lg px-3 py-2" value={receiverWalletId} onChange={(e) => setReceiverWalletId(e.target.value)} required>
              <option value="">Seçiniz</option>
              {whitelist.map((w) => (
                <option key={w.id} value={w.target_wallet_id}>{w.alias_name} (Wallet #{w.target_wallet_id})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tutar (₺)</label>
            <input className="w-full border rounded-lg px-3 py-2" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
            {Number(amount) > 50000 && <p className="text-xs text-amber-600 mt-1">50.000 ₺ üzeri işlemler Maker-Checker onayına düşer.</p>}
          </div>
          <button disabled={submitting || !myWallet} className="bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white rounded-lg px-4 py-2.5 font-medium">
            {submitting ? 'Gönderiliyor...' : 'Transferi Başlat'}
          </button>
        </form>
      </div>
    </div>
  )
}
