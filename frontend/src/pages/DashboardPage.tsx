import { useEffect, useState } from 'react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'

type Dealer = { id: number; name: string; status: string; wallet?: { balance: string; reserved_balance: string; status: string } }
type Transfer = { id: number; amount: string; status: string; type: string; created_at: string }

export default function DashboardPage() {
  const { user } = useAuth()
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const [dRes, tRes] = await Promise.all([api.get('/dealers'), api.get('/transfers')])
        setDealers(dRes.data)
        setTransfers(tRes.data)
      } catch (e: any) {
        setError(e?.response?.data?.detail || 'Veriler yüklenemedi')
      }
    }
    load()
  }, [])

  const totalBalance = dealers.reduce((acc, d) => acc + Number(d.wallet?.balance || 0), 0)
  const totalReserved = dealers.reduce((acc, d) => acc + Number(d.wallet?.reserved_balance || 0), 0)
  const frozen = dealers.filter((d) => d.status === 'FROZEN').length
  const pending = transfers.filter((t) => t.status === 'PENDING_APPROVAL').length
  const riskRejected = transfers.filter((t) => t.status === 'RISK_REJECTED').length

  const cards = [
    { label: 'Toplam Bakiye', value: `₺${totalBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}` },
    { label: 'Bloke Bakiye', value: `₺${totalReserved.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}` },
    { label: 'Bekleyen Onay', value: String(pending) },
    { label: 'Risk Engeli / Dondurulan', value: `${riskRejected} / ${frozen}` },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Hoş geldin, {user?.email}</p>
      </div>
      {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="text-sm text-slate-500">{c.label}</div>
            <div className="text-2xl font-semibold text-slate-900 mt-2">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-medium">Son İşlemler</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left px-4 py-3">ID</th>
                <th className="text-left px-4 py-3">Tür</th>
                <th className="text-left px-4 py-3">Tutar</th>
                <th className="text-left px-4 py-3">Durum</th>
                <th className="text-left px-4 py-3">Tarih</th>
              </tr>
            </thead>
            <tbody>
              {transfers.slice(0, 10).map((t) => (
                <tr key={t.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{t.id}</td>
                  <td className="px-4 py-3">{t.type}</td>
                  <td className="px-4 py-3">₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3">{new Date(t.created_at).toLocaleString('tr-TR')}</td>
                </tr>
              ))}
              {transfers.length === 0 && (
                <tr><td className="px-4 py-6 text-slate-500" colSpan={5}>Henüz işlem yok.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    SUCCESS: 'bg-emerald-50 text-emerald-700',
    PENDING_APPROVAL: 'bg-amber-50 text-amber-700',
    RISK_REJECTED: 'bg-red-50 text-red-700',
    REJECTED: 'bg-slate-100 text-slate-700',
    FAILED: 'bg-red-50 text-red-700',
  }
  return <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${map[status] || 'bg-slate-100 text-slate-700'}`}>{status}</span>
}
