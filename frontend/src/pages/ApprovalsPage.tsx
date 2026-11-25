import { useEffect, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Filter,
  Info,
  RefreshCw,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'

type Transfer = {
  id: number
  type: string
  amount: string
  status: string
  rejection_reason: string | null
  created_at: string
  sender_wallet_id: number | null
  receiver_wallet_id: number | null
}

export default function ApprovalsPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<Transfer[]>([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [rejectingId, setRejectingId] = useState<number | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const canApprove = !!user && ['SUPER_ADMIN', 'HQ_ADMIN'].includes(user.role)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/reports/transactions?status=PENDING_APPROVAL&page=1&size=50')
      setItems(res.data)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Onay bekleyen transferler yüklenemedi.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleApprove = async (id: number) => {
    setError(null)
    setMsg(null)
    try {
      await api.post(`/transfers/${id}/approve`, {})
      setMsg(`Transfer #${id} başarıyla onaylandı. Bloke bakiye alıcı cüzdana aktarıldı.`)
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Onay işlemi başarısız.')
    }
  }

  const handleReject = async (id: number) => {
    setError(null)
    setMsg(null)
    try {
      await api.post(`/transfers/${id}/reject`, {
        note: rejectReason.trim() || 'Onay masası yetkilisi tarafından reddedildi.',
      })
      setMsg(`Transfer #${id} reddedildi. Bloke tutar gönderici cüzdana iade edildi.`)
      setRejectingId(null)
      setRejectReason('')
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Ret işlemi başarısız.')
    }
  }

  const totalPendingAmount = items.reduce((acc, t) => acc + Number(t.amount || 0), 0)

  return (
    <div className="space-y-8">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="kicker">Çift Kontrollü Güvenlik (Separation of Duties)</p>
          <h1>Maker-Checker Onay Masası</h1>
          <p className="subtitle">
            50.000 ₺ üzeri bloke edilmiş transferleri inceleyin, çift doğrulama ile onaylayın veya gerekçe belirterek reddedin.
          </p>
        </div>
        <button onClick={load} className="btn-secondary shrink-0 whitespace-nowrap self-start md:self-auto text-sm py-2.5 px-4">
          <RefreshCw className="h-4 w-4" /> Listeyi Yenile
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

      {/* ══════════ METRICS CARDS ══════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Bekleyen İşlem Sayısı
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-3xl font-bold tabular-nums text-ink-950">
            {items.length} Adet
          </div>
          <p className="mt-1 text-xs text-amber-700 font-medium">Finans müdürü onayı bekliyor</p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Toplam Bloke Tutar
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Scale className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-3xl font-bold tabular-nums text-ink-950">
            ₺{totalPendingAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
          </div>
          <p className="mt-1 text-xs text-slate-500">Havuzda ayrılmış sermaye</p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Yetki Kuralı (RBAC)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-bold text-ink-950">
            {canApprove ? 'Onay Yetkisi Aktif' : 'Sadece Takip (Read-Only)'}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {canApprove ? 'HQ_ADMIN ve SUPER_ADMIN rolleri' : 'Operatör kendi başlattığını onaylayamaz'}
          </p>
        </div>
      </div>

      {/* ══════════ REJECTION MODAL / INLINE FORM ══════════ */}
      {rejectingId && (
        <div className="panel p-6 border-rose-200 bg-rose-50/40">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-rose-800 text-sm flex items-center gap-2">
              <ShieldAlert className="h-4 w-4" />
              Transfer #{rejectingId} İçin Ret Gerekçesi Girin
            </h3>
            <button
              onClick={() => { setRejectingId(null); setRejectReason('') }}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Vazgeç
            </button>
          </div>
          <input
            className="field bg-white"
            placeholder="Zorunlu ret nedeni (örn: Fatura tutarı uyuşmazlığı, bayi mutabakatı eksik)"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => { setRejectingId(null); setRejectReason('') }}
              className="btn-ghost text-xs py-2"
            >
              İptal
            </button>
            <button
              type="button"
              onClick={() => handleReject(rejectingId)}
              className="btn-danger text-xs py-2"
            >
              Kesin Olarak Reddet ve Bakiyeyi İade Et
            </button>
          </div>
        </div>
      )}

      {/* ══════════ TABLE SECTION ══════════ */}
      <div className="panel overflow-hidden">
        <div className="border-b border-line px-6 py-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-ink-950">Onay Kuyruğu</h2>
          <span className="text-xs text-slate-400">
            İşlemler geliş zamanına göre önceliklendirilir
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="table-premium w-full">
            <thead>
              <tr>
                <th>Transfer ID</th>
                <th>Gönderici Cüzdan</th>
                <th>Alıcı Cüzdan</th>
                <th>Tutar</th>
                <th>Kural / Eşik</th>
                <th>Talep Tarihi</th>
                <th className="text-right">Karar & Aksiyon</th>
              </tr>
            </thead>
            <tbody>
              {!loading && items.map((t) => (
                <tr key={t.id}>
                  <td className="font-mono text-xs font-bold text-brand-700">#{t.id}</td>
                  <td>
                    <span className="font-semibold text-ink-950">Wallet #{t.sender_wallet_id}</span>
                  </td>
                  <td>
                    <span className="font-semibold text-ink-950">Wallet #{t.receiver_wallet_id}</span>
                  </td>
                  <td className="tabular-nums font-bold text-ink-950 text-base">
                    ₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </td>
                  <td>
                    <span className="badge-warning">
                      &gt; 50.000 ₺ Eşik Aşımı
                    </span>
                  </td>
                  <td className="text-slate-500 text-xs">
                    {new Date(t.created_at).toLocaleString('tr-TR')}
                  </td>
                  <td className="text-right">
                    {canApprove ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleApprove(t.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 shadow-sm transition"
                        >
                          <Check className="h-3.5 w-3.5" /> Onayla
                        </button>
                        <button
                          onClick={() => setRejectingId(t.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                        >
                          <X className="h-3.5 w-3.5" /> Reddet
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">Yetki Yetersiz</span>
                    )}
                  </td>
                </tr>
              ))}

              {loading && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                      <span className="text-xs">Onay kuyruğu taranıyor...</span>
                    </div>
                  </td>
                </tr>
              )}

              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                        <CheckCircle2 className="h-6 w-6" />
                      </span>
                      <div>
                        <p className="font-bold text-ink-950 text-base">Onay Bekleyen İşlem Bulunmuyor</p>
                        <p className="text-xs text-slate-400 mt-1">
                          Şu anda 50.000 ₺ üzerinde onay masasına düşmüş bekleyen bakiye transferi yoktur.
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
