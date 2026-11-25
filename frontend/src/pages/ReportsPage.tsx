import { useEffect, useState } from 'react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'

type Transfer = { id: number; type: string; amount: string; status: string; rejection_reason: string | null; created_at: string }
type AuditLog = { id: number; action_type: string; entity_type: string | null; entity_id: string | null; created_at: string }
type Recon = { wallet_id: number; dealer_id: number | null; balance: string; reserved_balance: string; ledger_total: string; delta: string; status: string }

const STATUSES = ['', 'SUCCESS', 'PENDING_APPROVAL', 'RISK_REJECTED', 'REJECTED', 'FAILED']

export default function ReportsPage() {
  const { user } = useAuth()
  const [statusFilter, setStatusFilter] = useState('')
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [audits, setAudits] = useState<AuditLog[]>([])
  const [recon, setRecon] = useState<Recon[] | null>(null)
  const [receipt, setReceipt] = useState<any | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const canApprove = !!user && ['SUPER_ADMIN', 'HQ_ADMIN'].includes(user.role)

  const load = async (status = statusFilter) => {
    try {
      const qs = status ? `?page=1&size=50&status=${encodeURIComponent(status)}` : '?page=1&size=50'
      const [t, a] = await Promise.all([api.get(`/reports/transactions${qs}`), api.get('/reports/audit-logs?page=1&size=20')])
      setTransfers(t.data)
      setAudits(a.data)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Raporlar yüklenemedi')
    }
  }

  useEffect(() => { load() }, [])
  useEffect(() => { load(statusFilter) }, [statusFilter])

  const decide = async (id: number, action: 'approve' | 'reject') => {
    setError(null); setMsg(null)
    try {
      await api.post(`/transfers/${id}/${action}`, action === 'reject' ? { note: 'Panelden reddedildi' } : {})
      setMsg(`Transfer ${id} ${action === 'approve' ? 'onaylandı' : 'reddedildi'}.`)
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'İşlem başarısız')
    }
  }

  const runReconcile = async () => {
    setError(null); setMsg(null)
    try {
      const res = await api.post('/reports/reconcile')
      setRecon(res.data)
      setMsg('Mutabakat tamamlandı.')
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Mutabakat başarısız')
    }
  }

  const showReceipt = async (id: number) => {
    setError(null)
    try {
      const res = await api.get(`/transfers/${id}/receipt`)
      setReceipt(res.data)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Dekont alınamadı')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Raporlar & Mutabakat</h1>
          <p className="text-slate-500">İşlem geçmişi, onay masası, audit log ve gün sonu mutabakat.</p>
        </div>
        <button onClick={runReconcile} className="bg-slate-900 text-white rounded-lg px-4 py-2.5 font-medium hover:bg-slate-800">Mutabakat Çalıştır</button>
      </div>
      {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
      {msg && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{msg}</div>}
      {receipt && (
        <section className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3"><div className="font-medium">Dekont {receipt.receipt_id}</div><button onClick={() => setReceipt(null)} className="text-sm text-slate-500 hover:underline">Kapat</button></div>
          <pre className="text-xs bg-slate-50 p-4 rounded-lg overflow-auto">{JSON.stringify(receipt, null, 2)}</pre>
        </section>
      )}

      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="font-medium">İşlemler</div>
          <select className="border rounded-lg px-3 py-2 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {STATUSES.map((s) => <option key={s || 'ALL'} value={s}>{s || 'Tüm Durumlar'}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr>
              <th className="text-left px-4 py-3">ID</th><th className="text-left px-4 py-3">Tür</th><th className="text-left px-4 py-3">Tutar</th><th className="text-left px-4 py-3">Durum</th><th className="text-left px-4 py-3">Tarih</th><th className="text-left px-4 py-3">Aksiyon</th>
            </tr></thead>
            <tbody>
              {transfers.map((t) => (
                <tr key={t.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{t.id}</td>
                  <td className="px-4 py-3">{t.type}</td>
                  <td className="px-4 py-3">₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3">{t.status}{t.rejection_reason ? <div className="text-xs text-slate-500">{t.rejection_reason}</div> : null}</td>
                  <td className="px-4 py-3">{new Date(t.created_at).toLocaleString('tr-TR')}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button onClick={() => showReceipt(t.id)} className="text-brand-700 hover:underline">Dekont</button>
                    {canApprove && t.status === 'PENDING_APPROVAL' && (
                      <>
                        <button onClick={() => decide(t.id, 'approve')} className="text-emerald-700 hover:underline">Onayla</button>
                        <button onClick={() => decide(t.id, 'reject')} className="text-red-700 hover:underline">Reddet</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {transfers.length === 0 && <tr><td className="px-4 py-6 text-slate-500" colSpan={6}>Kayıt yok.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {recon && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 font-medium">Mutabakat Sonucu</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr>
                <th className="text-left px-4 py-3">Wallet</th><th className="text-left px-4 py-3">Bakiye</th><th className="text-left px-4 py-3">Bloke</th><th className="text-left px-4 py-3">Ledger</th><th className="text-left px-4 py-3">Delta</th><th className="text-left px-4 py-3">Durum</th>
              </tr></thead>
              <tbody>
                {recon.map((r) => (
                  <tr key={r.wallet_id} className="border-t border-slate-100">
                    <td className="px-4 py-3">#{r.wallet_id}</td>
                    <td className="px-4 py-3">₺{Number(r.balance).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3">₺{Number(r.reserved_balance).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3">₺{Number(r.ledger_total).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3">₺{Number(r.delta).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3"><span className={r.status === 'RECONCILED_OK' ? 'text-emerald-700' : 'text-red-700 font-medium'}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-medium">Audit Log (Son 20)</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr>
              <th className="text-left px-4 py-3">ID</th><th className="text-left px-4 py-3">Aksiyon</th><th className="text-left px-4 py-3">Entity</th><th className="text-left px-4 py-3">Tarih</th>
            </tr></thead>
            <tbody>
              {audits.map((a) => (
                <tr key={a.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{a.id}</td>
                  <td className="px-4 py-3">{a.action_type}</td>
                  <td className="px-4 py-3">{a.entity_type}:{a.entity_id}</td>
                  <td className="px-4 py-3">{new Date(a.created_at).toLocaleString('tr-TR')}</td>
                </tr>
              ))}
              {audits.length === 0 && <tr><td className="px-4 py-6 text-slate-500" colSpan={4}>Kayıt yok.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
