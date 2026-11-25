import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  History,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShieldCheck,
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

type Dealer = {
  id: number
  dealer_code: string
  name: string
  region: string | null
  wallet?: { id: number; balance: string; reserved_balance: string }
}

const REJECT_PRESETS = [
  'Fatura tutarı uyuşmazlığı',
  'Bayi mutabakatı eksik',
  'Günlük operasyon limiti doğrulaması gerekiyor',
]

export default function ApprovalsPage() {
  const { user } = useAuth()
  const [pendingItems, setPendingItems] = useState<Transfer[]>([])
  const [historyItems, setHistoryItems] = useState<Transfer[]>([])
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [threshold, setThreshold] = useState<number>(50000)
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending')
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<number | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [rejectingId, setRejectingId] = useState<number | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const canApprove = !!user && ['SUPER_ADMIN', 'HQ_ADMIN'].includes(user.role)

  const walletMap = useMemo(() => {
    const map = new Map<number, { name: string; code: string; region: string | null }>()
    for (const d of dealers) {
      if (d.wallet?.id) {
        map.set(d.wallet.id, { name: d.name, code: d.dealer_code, region: d.region })
      }
    }
    return map
  }, [dealers])

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [pendingRes, allRes, dealersRes] = await Promise.all([
        api.get('/transfers?status=PENDING_APPROVAL&page=1&size=100'),
        api.get('/transfers?page=1&size=50'),
        api.get('/dealers'),
      ])
      setPendingItems(pendingRes.data)
      setHistoryItems(
        (allRes.data as Transfer[]).filter((t) =>
          ['SUCCESS', 'REJECTED', 'RISK_REJECTED'].includes(t.status) && Number(t.amount) >= 50000
        )
      )
      setDealers(dealersRes.data)
      try {
        const ruleRes = await api.get('/risk-rules')
        if (ruleRes.data?.maker_checker_threshold) {
          setThreshold(Number(ruleRes.data.maker_checker_threshold))
        }
      } catch {
        // Non-admin roles may not read risk-rules; default 50000 is fine
      }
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
    setProcessingId(id)
    try {
      await api.post(`/transfers/${id}/approve`, {})
      setMsg(`Transfer #${id} onaylandı. Bloke tutar alıcı bayinin cüzdanına atomik olarak aktarıldı.`)
      await load()
      window.dispatchEvent(new Event('pg:approvals-changed'))
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Onay işlemi başarısız.')
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async (id: number) => {
    setError(null)
    setMsg(null)
    setProcessingId(id)
    try {
      await api.post(`/transfers/${id}/reject`, {
        note: rejectReason.trim() || 'Onay masası yetkilisi tarafından reddedildi.',
      })
      setMsg(`Transfer #${id} reddedildi. Bloke tutar gönderici bayinin kullanılabilir bakiyesine iade edildi.`)
      setRejectingId(null)
      setRejectReason('')
      await load()
      window.dispatchEvent(new Event('pg:approvals-changed'))
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Ret işlemi başarısız.')
    } finally {
      setProcessingId(null)
    }
  }

  const renderWallet = (walletId: number | null) => {
    if (!walletId) return <span className="text-slate-400">Merkez / Harici</span>
    const info = walletMap.get(walletId)
    if (!info) return <span className="font-semibold text-ink-950">Wallet #{walletId}</span>
    return (
      <div>
        <div className="font-semibold text-ink-950">{info.name}</div>
        <div className="text-xs text-slate-500 font-mono">{info.code} · #{walletId}</div>
      </div>
    )
  }

  const totalPendingAmount = pendingItems.reduce((acc, t) => acc + Number(t.amount || 0), 0)

  return (
    <div className="space-y-6">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="kicker">Çift Kontrollü Onay</p>
          <h1>Onay Masası</h1>
          <p className="subtitle">
            ₺{threshold.toLocaleString('tr-TR')} üzeri bloke edilmiş bayi transferlerini inceleyin; ikinci yetkili olarak onaylayın veya gerekçe belirterek iade edin.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="btn-secondary shrink-0 whitespace-nowrap self-start px-4 py-2.5 text-sm md:self-auto"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Listeyi Yenile
        </button>
      </div>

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

      {/* ══════════ METRICS CARDS ══════════ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Bekleyen İşlem Sayısı
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-3xl font-bold tabular-nums text-ink-950">
            {pendingItems.length} Adet
          </div>
          <p className="mt-1 text-xs font-medium text-amber-700">
            {pendingItems.length > 0 ? 'Merkez finans yetkilisi kararı bekliyor' : 'Kuyruk tamamen temiz'}
          </p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Toplam Bloke Tutar
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Scale className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-3xl font-bold tabular-nums text-ink-950">
            ₺{totalPendingAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
          </div>
          <p className="mt-1 text-xs text-slate-500">Onay sonuçlanana kadar ayrılmış sermaye</p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Yetki Kapsamı
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-bold text-ink-950">
            {canApprove ? 'Onay Yetkisi Aktif' : 'Sadece Takip'}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {canApprove
              ? 'İşlemi başlatan kendi talebini onaylayamaz'
              : 'Yalnızca Süper/Merkez Yönetici karar verebilir'}
          </p>
        </div>
      </div>

      {/* ══════════ REJECTION INLINE PANEL ══════════ */}
      {rejectingId && (
        <div className="panel space-y-4 border-rose-200 bg-rose-50/50 p-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-rose-800">
              <ShieldAlert className="h-5 w-5" />
              Transfer #{rejectingId} İçin Ret Gerekçesi
            </h3>
            <button
              type="button"
              onClick={() => {
                setRejectingId(null)
                setRejectReason('')
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Vazgeç
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {REJECT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setRejectReason(preset)}
                className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-800 transition hover:bg-rose-100"
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            className="field bg-white text-sm"
            placeholder="Ret gerekçesini yazın (boş bırakılırsa standart not kaydedilir)"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setRejectingId(null)
                setRejectReason('')
              }}
              className="btn-ghost py-2 text-sm"
            >
              İptal
            </button>
            <button
              type="button"
              disabled={processingId === rejectingId}
              onClick={() => handleReject(rejectingId)}
              className="btn-danger py-2 text-sm"
            >
              <XCircle className="h-4 w-4" />
              {processingId === rejectingId ? 'Reddediliyor...' : 'Reddet ve Bakiyeyi İade Et'}
            </button>
          </div>
        </div>
      )}

      {/* ══════════ TABS & TABLE SECTION ══════════ */}
      <div className="panel overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-line px-6 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === 'pending'
                  ? 'bg-ink-950 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <Clock className="h-4 w-4" />
              Onay Bekleyenler
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  activeTab === 'pending' ? 'bg-white/20 text-white' : 'bg-white text-slate-700'
                }`}
              >
                {pendingItems.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === 'history'
                  ? 'bg-ink-950 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <History className="h-4 w-4" />
              Sonuçlanan Kararlar
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  activeTab === 'history' ? 'bg-white/20 text-white' : 'bg-white text-slate-700'
                }`}
              >
                {historyItems.length}
              </span>
            </button>
          </div>
          <span className="text-xs text-slate-500">
            Eşik: ₺{threshold.toLocaleString('tr-TR')} üzeri transferler
          </span>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'pending' ? (
            <table className="table-premium w-full">
              <thead>
                <tr>
                  <th className="whitespace-nowrap">Transfer ID</th>
                  <th>Gönderici Bayi</th>
                  <th>Alıcı Bayi</th>
                  <th className="whitespace-nowrap">Tutar</th>
                  <th className="whitespace-nowrap">Kural / Eşik</th>
                  <th className="whitespace-nowrap">Talep Tarihi</th>
                  <th className="whitespace-nowrap text-right">Karar & Aksiyon</th>
                </tr>
              </thead>
              <tbody>
                {!loading &&
                  pendingItems.map((t) => {
                    const busy = processingId === t.id
                    return (
                      <tr key={t.id}>
                        <td className="whitespace-nowrap font-mono text-xs font-bold text-brand-700">#{t.id}</td>
                        <td>{renderWallet(t.sender_wallet_id)}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            {renderWallet(t.receiver_wallet_id)}
                          </div>
                        </td>
                        <td className="whitespace-nowrap text-base font-bold tabular-nums text-ink-950">
                          ₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="badge-warning">
                            &gt; ₺{threshold.toLocaleString('tr-TR')} Eşik Aşımı
                          </span>
                        </td>
                        <td className="whitespace-nowrap text-xs text-slate-500">
                          {new Date(t.created_at).toLocaleString('tr-TR')}
                        </td>
                        <td className="whitespace-nowrap text-right">
                          {canApprove ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleApprove(t.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" />
                                {busy ? 'İşleniyor...' : 'Onayla'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setRejectingId(t.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                              >
                                <X className="h-3.5 w-3.5" /> Reddet
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-slate-400">Yetki Yetersiz</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}

                {loading && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center gap-2">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                        <span className="text-sm">Onay kuyruğu yükleniyor...</span>
                      </div>
                    </td>
                  </tr>
                )}

                {!loading && pendingItems.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center text-slate-400">
                      <div className="flex flex-col items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                          <CheckCircle2 className="h-6 w-6" />
                        </span>
                        <div>
                          <p className="text-base font-bold text-ink-950">Onay Bekleyen İşlem Bulunmuyor</p>
                          <p className="mt-1 text-sm text-slate-500">
                            ₺{threshold.toLocaleString('tr-TR')} üzerinde yeni bir transfer başlatıldığında burada anlık görünecektir.
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="table-premium w-full">
              <thead>
                <tr>
                  <th className="whitespace-nowrap">Transfer ID</th>
                  <th>Gönderici Bayi</th>
                  <th>Alıcı Bayi</th>
                  <th className="whitespace-nowrap">Tutar</th>
                  <th className="whitespace-nowrap">Karar</th>
                  <th>Açıklama / Gerekçe</th>
                  <th className="whitespace-nowrap">Tarih</th>
                </tr>
              </thead>
              <tbody>
                {historyItems.map((t) => (
                  <tr key={t.id}>
                    <td className="whitespace-nowrap font-mono text-xs font-bold text-brand-700">#{t.id}</td>
                    <td>{renderWallet(t.sender_wallet_id)}</td>
                    <td>{renderWallet(t.receiver_wallet_id)}</td>
                    <td className="whitespace-nowrap font-bold tabular-nums text-ink-950">
                      ₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="whitespace-nowrap">
                      {t.status === 'SUCCESS' ? (
                        <span className="badge-success">Onaylandı</span>
                      ) : t.status === 'REJECTED' ? (
                        <span className="badge-danger">Reddedildi</span>
                      ) : (
                        <span className="badge-danger">Risk Reddi</span>
                      )}
                    </td>
                    <td className="text-xs text-slate-600">{t.rejection_reason || 'Çift onay ile tamamlandı'}</td>
                    <td className="whitespace-nowrap text-xs text-slate-500">
                      {new Date(t.created_at).toLocaleString('tr-TR')}
                    </td>
                  </tr>
                ))}
                {!loading && historyItems.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-500">
                      Henüz sonuçlanmış yüksek tutarlı karar kaydı bulunmuyor.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
