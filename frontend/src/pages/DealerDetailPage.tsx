import { FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Snowflake,
  Wallet,
} from 'lucide-react'
import api, { apiErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'

type WalletInfo = { id: number; balance: string; reserved_balance: string; status: string }
type Dealer = { id: number; dealer_code: string; name: string; region: string | null; status: string; created_at?: string; wallet?: WalletInfo }
type Whitelist = { id: number; target_wallet_id: number; alias_name: string; is_active: boolean }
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

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  SUCCESS: { label: 'Tamamlandı', cls: 'badge-success' },
  PENDING_APPROVAL: { label: 'Onay Bekliyor', cls: 'badge-warning' },
  RISK_REJECTED: { label: 'Risk Reddi', cls: 'badge-danger' },
  REJECTED: { label: 'Reddedildi', cls: 'badge-danger' },
  FAILED: { label: 'Başarısız', cls: 'badge-danger' },
}

export default function DealerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dealerId = Number(id)
  const { user } = useAuth()

  const [allDealers, setAllDealers] = useState<Dealer[]>([])
  const [whitelist, setWhitelist] = useState<Whitelist[]>([])
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const [showTopup, setShowTopup] = useState(false)
  const [topupAmount, setTopupAmount] = useState('')
  const [submittingTopup, setSubmittingTopup] = useState(false)

  const [showAddWl, setShowAddWl] = useState(false)
  const [detailTab, setDetailTab] = useState<'movements' | 'whitelist'>('movements')
  const [wlTargetWalletId, setWlTargetWalletId] = useState('')
  const [wlAlias, setWlAlias] = useState('')
  const [confirmFreeze, setConfirmFreeze] = useState(false)

  const canManage = !!user && ['SUPER_ADMIN', 'HQ_ADMIN'].includes(user.role)
  const canFreeze = !!user && ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN'].includes(user.role)

  const dealer = useMemo(() => allDealers.find((d) => d.id === dealerId) || null, [allDealers, dealerId])

  const walletToDealer = useMemo(() => {
    const map = new Map<number, Dealer>()
    for (const d of allDealers) {
      if (d.wallet?.id) map.set(d.wallet.id, d)
    }
    return map
  }, [allDealers])

  const load = async () => {
    if (!dealerId || Number.isNaN(dealerId)) return
    setLoading(true)
    setError(null)
    try {
      const [dealersRes, wlRes, txRes] = await Promise.all([
        api.get('/dealers'),
        api.get(`/dealers/${dealerId}/whitelist`),
        api.get('/transfers?page=1&size=200'),
      ])
      setAllDealers(dealersRes.data)
      setWhitelist(wlRes.data)
      setTransfers(txRes.data)
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Bayi detayları yüklenemedi.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [dealerId])

  const dealerTransfers = useMemo(() => {
    const wid = dealer?.wallet?.id
    if (!wid) return []
    return transfers.filter((t) => t.sender_wallet_id === wid || t.receiver_wallet_id === wid)
  }, [transfers, dealer])

  const availableTargetDealers = useMemo(() => {
    const existingIds = new Set(whitelist.map((w) => w.target_wallet_id))
    return allDealers.filter(
      (d) => d.id !== dealerId && d.wallet?.id && !existingIds.has(d.wallet.id)
    )
  }, [allDealers, dealerId, whitelist])

  const toggleFreeze = async () => {
    if (!dealer) return
    setError(null)
    setMsg(null)
    const nextStatus = dealer.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE'
    try {
      await api.patch(`/dealers/${dealer.id}/status`, { status: nextStatus })
      setMsg(`${dealer.name} durumu ${nextStatus === 'FROZEN' ? 'Donduruldu' : 'Aktif'} olarak güncellendi.`)
      setConfirmFreeze(false)
      await load()
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Bayi durumu güncellenemedi.'))
    }
  }

  const submitTopup = async (e: FormEvent) => {
    e.preventDefault()
    if (!dealer?.wallet?.id) return
    setError(null)
    setMsg(null)
    setSubmittingTopup(true)
    try {
      const key = crypto.randomUUID()
      await api.post(
        `/wallets/${dealer.wallet.id}/topup`,
        { amount: Number(topupAmount) },
        { headers: { 'X-Idempotency-Key': key } }
      )
      setMsg(
        `${dealer.name} cüzdanına ₺${Number(topupAmount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} bakiye yüklendi.`
      )
      setTopupAmount('')
      setShowTopup(false)
      await load()
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Bakiye yükleme başarısız.'))
    } finally {
      setSubmittingTopup(false)
    }
  }

  const addWhitelist = async (e: FormEvent) => {
    e.preventDefault()
    if (!dealer) return
    setError(null)
    setMsg(null)
    try {
      await api.post(`/dealers/${dealer.id}/whitelist`, {
        target_wallet_id: Number(wlTargetWalletId),
        alias_name: wlAlias.trim(),
      })
      setMsg(`Yeni izinli alıcı (${wlAlias.trim()}) Whitelist'e eklendi.`)
      setWlTargetWalletId('')
      setWlAlias('')
      setShowAddWl(false)
      await load()
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Whitelist kaydı eklenemedi.'))
    }
  }

  const toggleWhitelist = async (wl: Whitelist) => {
    if (!dealer) return
    setError(null)
    setMsg(null)
    try {
      await api.patch(`/dealers/${dealer.id}/whitelist/${wl.id}`, { is_active: !wl.is_active })
      setMsg(`${wl.alias_name} izin durumu güncellendi.`)
      await load()
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'İzin durumu güncellenemedi.'))
    }
  }

  if (loading && !dealer) {
    return (
      <div className="panel flex flex-col items-center justify-center py-20 text-slate-500">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        <p className="mt-3 text-sm">Bayi profili yükleniyor...</p>
      </div>
    )
  }

  if (!loading && !dealer) {
    return (
      <div className="panel p-10 text-center">
        <p className="text-base font-bold text-ink-950">Bayi kaydı bulunamadı</p>
        <p className="mt-1 text-sm text-slate-500">Aradığınız bayi silinmiş veya erişim kapsamınız dışında olabilir.</p>
        <Link to="/dealers" className="btn-primary mt-5 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Bayiler listesine dön
        </Link>
      </div>
    )
  }

  const balance = Number(dealer?.wallet?.balance || 0)
  const reserved = Number(dealer?.wallet?.reserved_balance || 0)
  const totalCapital = balance + reserved
  const activeWhitelistCount = whitelist.filter((w) => w.is_active).length

  return (
    <div className="space-y-6">
      {/* ══════════ BREADCRUMB & HEADER ══════════ */}
      <div className="space-y-3">
        {/* Unified Dealer Identity & Status Banner */}
        <div className="panel flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/dealers'))}
              title="Önceki sayfaya dön"
              aria-label="Önceki sayfaya dön"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-paper text-slate-600 transition hover:bg-paper-alt hover:text-ink-950"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-ink-950 truncate">
                  {dealer!.name}
                </h2>
                <span className={`badge ${dealer!.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                  <span className={`dot ${dealer!.status === 'ACTIVE' ? 'dot-active' : 'dot-frozen'}`} />
                  {dealer!.status === 'ACTIVE' ? 'Aktif Şube' : 'Donduruldu'}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="rounded-md border border-line bg-paper px-2 py-0.5 font-mono font-bold text-brand-700">
                  {dealer!.dealer_code}
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 font-medium text-ink-800">
                  <MapPin className="h-3.5 w-3.5 text-copper-500" />
                  {dealer!.region || 'Bölge belirtilmedi'}
                </span>
                <span className="text-slate-300">•</span>
                <span className="font-mono text-slate-500">Cüzdan #{dealer!.wallet?.id ?? '—'}</span>
              </div>
            </div>
          </div>

          {canFreeze && (
            <div className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => (dealer!.status === 'ACTIVE' ? setConfirmFreeze((v) => !v) : void toggleFreeze())}
                className={`whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                  dealer!.status === 'ACTIVE'
                    ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                {dealer!.status === 'ACTIVE' ? 'Bayiyi Dondur' : 'Bayiyi Aktifleştir'}
              </button>
            </div>
          )}
        </div>
      </div>

      {confirmFreeze && dealer!.status === 'ACTIVE' && (
        <div className="panel flex flex-col justify-between gap-3 border-rose-200 bg-rose-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-sm text-rose-900">
            <Snowflake className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <strong>{dealer!.name}</strong> geçici olarak dondurulacak. Dondurulan şube tekrar aktifleştirilene kadar yeni transfer başlatamaz.
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => setConfirmFreeze(false)} className="btn-ghost py-2 text-xs">
              Vazgeç
            </button>
            <button type="button" onClick={toggleFreeze} className="btn-danger py-2 text-xs">
              Evet, Bayiyi Dondur
            </button>
          </div>
        </div>
      )}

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

      {/* ══════════ QUICK TOPUP INLINE PANEL ══════════ */}
      {canManage && showTopup && (
        <form onSubmit={submitTopup} className="panel space-y-4 border-brand-300 bg-brand-50/20 p-6 animate-scale-in">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink-950">
              <CreditCard className="h-4 w-4 text-brand-700" />
              {dealer!.name} — Hızlı Bakiye Yükleme (Wallet #{dealer!.wallet?.id})
            </h2>
            <button type="button" onClick={() => setShowTopup(false)} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
              Kapat
            </button>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-lg font-bold text-slate-400">₺</span>
              <input
                type="number"
                min="1"
                step="0.01"
                className="field pl-9 text-base font-bold tabular-nums"
                placeholder="Yüklenecek tutar (TRY)"
                value={topupAmount}
                onChange={(e) => setTopupAmount(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {[25000, 50000, 100000, 250000].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => setTopupAmount(String(quick))}
                  className="rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-500 hover:text-brand-700"
                >
                  +₺{quick.toLocaleString('tr-TR')}
                </button>
              ))}
            </div>
            <button type="submit" disabled={submittingTopup} className="btn-primary whitespace-nowrap px-5 py-3 text-sm">
              {submittingTopup ? 'Yükleniyor...' : 'Bakiyeyi Yükle'}
            </button>
          </div>
        </form>
      )}

      {/* ══════════ 4 KPI CARDS ══════════ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel p-5">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Kullanılabilir Bakiye</span>
            <Wallet className="h-4 w-4 text-brand-700" />
          </div>
          <div className="mt-3 font-display text-2xl font-bold tabular-nums text-ink-950 sm:text-[26px]">
            ₺{balance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
          </div>
          <span className="mt-1 block text-xs font-medium text-emerald-700">Anında transfere uygun</span>
        </div>

        <div className="panel p-5">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Bloke / Bekleyen</span>
            <Lock className="h-4 w-4 text-amber-700" />
          </div>
          <div className="mt-3 font-display text-2xl font-bold tabular-nums text-amber-700 sm:text-[26px]">
            ₺{reserved.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
          </div>
          <span className="mt-1 block text-xs text-slate-500">Maker-Checker onay havuzunda</span>
        </div>

        <div className="panel p-5">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Toplam Sermaye</span>
            <Building2 className="h-4 w-4 text-slate-600" />
          </div>
          <div className="mt-3 font-display text-2xl font-bold tabular-nums text-ink-950 sm:text-[26px]">
            ₺{totalCapital.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
          </div>
          <span className="mt-1 block text-xs text-slate-500">Kullanılabilir + Bloke toplamı</span>
        </div>

        <div className="panel p-5">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">İzinli Alıcılar</span>
            {dealer!.status === 'FROZEN' ? (
              <Snowflake className="h-4 w-4 text-rose-600" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-brand-700" />
            )}
          </div>
          <div className="mt-3 font-display text-3xl font-bold text-ink-950">
            {activeWhitelistCount} <span className="text-base font-medium text-slate-400">/ {whitelist.length}</span>
          </div>
          <span className="mt-1 block text-xs text-slate-500">Aktif onaylı transfer hedefi</span>
        </div>
      </div>

      {/* ══════════ TABBED DETAIL PANEL: MOVEMENTS & WHITELIST ══════════ */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-card">
          <div className="inline-flex rounded-xl border border-line bg-paper p-1">
            <button
              type="button"
              onClick={() => setDetailTab('movements')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                detailTab === 'movements' ? 'bg-ink-950 text-white shadow-sm' : 'text-slate-600 hover:text-ink-950'
              }`}
            >
              Bayi İşlem Hareketleri
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${detailTab === 'movements' ? 'bg-white/20 text-white' : 'bg-white text-slate-700'}`}>
                {dealerTransfers.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setDetailTab('whitelist')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                detailTab === 'whitelist' ? 'bg-ink-950 text-white shadow-sm' : 'text-slate-600 hover:text-ink-950'
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              İzinli Alıcı Hesapları
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${detailTab === 'whitelist' ? 'bg-white/20 text-white' : 'bg-white text-slate-700'}`}>
                {activeWhitelistCount}/{whitelist.length}
              </span>
            </button>
          </div>
        </div>

        {/* SEKME 1: BAYİ TRANSFER HAREKETLERİ */}
        {detailTab === 'movements' && (
        <div className="panel overflow-hidden">
          <div className="border-b border-line px-6 py-4">
            <h2 className="text-base font-bold text-ink-950">Bayi İşlem Hareketleri</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Bu cüzdandan çıkan ve bu cüzdana giren son finansal kayıtlar ({dealerTransfers.length})
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {dealerTransfers.map((t) => {
              const isIncoming = t.receiver_wallet_id === dealer!.wallet?.id
              const otherWalletId = isIncoming ? t.sender_wallet_id : t.receiver_wallet_id
              const otherDealer = otherWalletId ? walletToDealer.get(otherWalletId) : null
              const badge = STATUS_BADGE[t.status] || { label: t.status, cls: 'badge-neutral' }
              return (
                <div key={t.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition hover:bg-slate-50/70">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isIncoming ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isIncoming ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink-950">
                        {otherDealer ? otherDealer.name : t.type === 'TOPUP' ? 'Sanal POS / Merkez Yükleme' : `Wallet #${otherWalletId ?? '—'}`}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-brand-700">#{t.id}</span>
                        {' · '}
                        {isIncoming ? 'Gelen Transfer' : 'Giden Transfer'}
                        {otherDealer ? ` · ${otherDealer.dealer_code}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className={badge.cls}>{badge.label}</span>
                    <div className="text-right">
                      <p className={`text-sm font-bold tabular-nums ${isIncoming ? 'text-emerald-700' : 'text-ink-950'}`}>
                        {isIncoming ? '+' : '−'}₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {new Date(t.created_at).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
            {dealerTransfers.length === 0 && (
              <div className="px-6 py-12 text-center text-sm text-slate-500">
                Bu şubeye ait henüz transfer hareketi bulunmuyor.
              </div>
            )}
          </div>
        </div>
        )}

        {/* SEKME 2: İZİNLİ TRANSFER HESAPLARI (WHITELIST) */}
        {detailTab === 'whitelist' && (
        <div className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-ink-950">
                <Lock className="h-4 w-4 text-brand-700" />
                İzinli Alıcı Hesapları
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Bu şube yalnızca izin anahtarı açık onaylı hesaplara transfer yapabilir
              </p>
            </div>
            {canManage && (
              <button
                type="button"
                onClick={() => setShowAddWl(!showAddWl)}
                className="btn-primary shrink-0 whitespace-nowrap px-4 py-2 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> {showAddWl ? 'Formu Kapat' : 'Hesap Ekle'}
              </button>
            )}
          </div>

          {canManage && showAddWl && (
            <form onSubmit={addWhitelist} className="space-y-3 border-b border-line bg-paper-alt p-5 animate-scale-in">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Yeni İzinli Şube Hesabı Ekle
              </p>
              <select
                className="field text-sm"
                value={wlTargetWalletId}
                onChange={(e) => {
                  const val = e.target.value
                  setWlTargetWalletId(val)
                  const target = allDealers.find((d) => String(d.wallet?.id) === val)
                  if (target) setWlAlias(`${target.name} Hesabı`)
                }}
                required
              >
                <option value="">Hedef şube cüzdanı seçin...</option>
                {availableTargetDealers.map((d) => (
                  <option key={d.id} value={d.wallet?.id}>
                    {d.name} ({d.dealer_code} · Wallet #{d.wallet?.id})
                  </option>
                ))}
              </select>
              <input
                className="field text-sm"
                placeholder="Hesap tanımı / Alias"
                value={wlAlias}
                onChange={(e) => setWlAlias(e.target.value)}
                required
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddWl(false)} className="btn-ghost py-1.5 text-xs">
                  İptal
                </button>
                <button type="submit" className="btn-primary py-1.5 text-xs">
                  Kaydet
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
            {whitelist.map((wl) => {
              const targetDealer = walletToDealer.get(wl.target_wallet_id)
              const displayName = targetDealer ? targetDealer.name : wl.alias_name
              return (
                <div
                  key={wl.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 transition ${
                    wl.is_active
                      ? 'border-line bg-paper/40 hover:border-brand-500/40 hover:bg-white'
                      : 'border-line/70 bg-slate-50/70'
                  }`}
                >
                  <div className="min-w-0">
                    <p className={`truncate text-sm font-semibold ${wl.is_active ? 'text-ink-950' : 'text-slate-400 line-through'}`}>
                      {displayName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {targetDealer ? `${targetDealer.dealer_code} · ${targetDealer.region || ''}` : `Wallet #${wl.target_wallet_id}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className={`text-xs font-semibold ${wl.is_active ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {wl.is_active ? 'İzinli' : 'Kapalı'}
                    </span>
                    {canManage && (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={wl.is_active}
                        aria-label={`${displayName} transfer iznini değiştir`}
                        title={wl.is_active ? 'Transfer iznini kapat' : 'Transfer iznini aç'}
                        onClick={() => toggleWhitelist(wl)}
                        className={`appearance-switch ${wl.is_active ? 'is-on' : ''}`}
                      >
                        <span />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
            {whitelist.length === 0 && (
              <div className="col-span-full px-6 py-10 text-center text-sm text-slate-500">
                Bu bayiye henüz izinli alıcı hesabı tanımlanmamış.
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  )
}
