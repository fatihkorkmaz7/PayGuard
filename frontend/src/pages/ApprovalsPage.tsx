import { useEffect, useState } from 'react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'

type Transfer = { id: number; type: string; amount: string; status: string; rejection_reason: string | null; created_at: string; sender_wallet_id: number | null; receiver_wallet_id: number | null }

export default function ApprovalsPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<Transfer[]>([])
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const canApprove = !!user && ['SUPER_ADMIN', 'HQ_ADMIN'].includes(user.role)

  const load = async () => {
    try {
      const res = await api.get('/reports/transactions?status=PENDING_APPROVAL&page=1&size=50')
      setItems(res.data)
    } catch (e: any) { setError(e?.response?.data?.detail || 'Onay kuyruğu yüklenemedi') }
  }
  useEffect(() => { load() }, [])

  const decide = async (id: number, action: 'approve' | 'reject') => {
    setError(null); setMsg(null)
    try {
      await api.post(`/transfers/${id}/${action}`, action === 'reject' ? { note: 'Onay ekranından reddedildi' } : {})
      setMsg(`Transfer ${id} ${action === 'approve' ? 'onaylandı' : 'reddedildi'}.`)
      await load()
    } catch (e: any) { setError(e?.response?.data?.detail || 'İşlem başarısız') }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Onay Masası (Maker-Checker)</h1>
        <p className="text-slate-500">Eşik üstü bekleyen transferleri onaylayın veya reddedin.</p>
      </div>
      {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
      {msg && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{msg}</div>}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600"><tr>
            <th className="text-left px-4 py-3">ID</th><th className="text-left px-4 py-3">Gönderen</th><th className="text-left px-4 py-3">Alıcı</th><th className="text-left px-4 py-3">Tutar</th><th className="text-left px-4 py-3">Tarih</th><th className="text-left px-4 py-3">Aksiyon</th>
          </tr></thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id} className="border-t border-slate-100">
                <td className="px-4 py-3">{t.id}</td>
                <td className="px-4 py-3">#{t.sender_wallet_id}</td>
                <td className="px-4 py-3">#{t.receiver_wallet_id}</td>
                <td className="px-4 py-3">₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                <td className="px-4 py-3">{new Date(t.created_at).toLocaleString('tr-TR')}</td>
                <td className="px-4 py-3 space-x-2">
                  {canApprove ? (<><button onClick={() => decide(t.id, 'approve')} className="text-emerald-700 hover:underline">Onayla</button><button onClick={() => decide(t.id, 'reject')} className="text-red-700 hover:underline">Reddet</button></>) : <span className="text-slate-400">Yetki yok</span>}
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td className="px-4 py-6 text-slate-500" colSpan={6}>Bekleyen onay yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
