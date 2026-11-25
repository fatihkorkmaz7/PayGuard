import { FormEvent, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Scale,
  Send,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import api, { apiErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'

type WalletData = { id: number; dealer_id: number | null; balance: string; reserved_balance: string; status: string }
type Dealer = { id: number; dealer_code: string; name: string; region: string | null; status: string; wallet?: WalletData }
type Whitelist = { id: number; target_wallet_id: number; alias_name: string; is_active: boolean }

const TRANSFER_PURPOSES = [
  'Stok / Mal Aktarımı',
  'Bölge Bütçe Desteği',
  'Dağıtım Havuzu Ödemesi',
  'Merkez Mahsuplaşma',
]

export default function TransferPage() {
  const { user } = useAuth()
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [selectedSenderDealerId, setSelectedSenderDealerId] = useState<number | null>(null)
  const [whitelist, setWhitelist] = useState<Whitelist[]>([])
  const [threshold, setThreshold] = useState<number>(50000)
  const [receiverWalletId, setReceiverWalletId] = useState('')
  const [amount, setAmount] = useState('')
  const [purpose, setPurpose] = useState<string>(TRANSFER_PURPOSES[0])
  const [description, setDescription] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const isHqUser = !!user && ['SUPER_ADMIN', 'HQ_ADMIN'].includes(user.role)

  const activeDealers = useMemo(
    () => dealers.filter((d) => d.status === 'ACTIVE' && d.wallet?.id),
    [dealers]
  )

  const senderDealer = useMemo(() => {
    if (!isHqUser && user?.dealer_id) {
      return dealers.find((d) => d.id === user.dealer_id) || null
    }
    if (selectedSenderDealerId) {
      return dealers.find((d) => d.id === selectedSenderDealerId) || null
    }
    return activeDealers[0] || null
  }, [dealers, activeDealers, isHqUser, user, selectedSenderDealerId])

  const senderWallet = senderDealer?.wallet || null
  const numAmount = Number(amount) || 0
  const isMakerChecker = numAmount > threshold

  const walletToDealer = useMemo(() => {
    const map = new Map<number, Dealer>()
    for (const d of dealers) {
      if (d.wallet?.id) map.set(d.wallet.id, d)
    }
    return map
  }, [dealers])

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const dRes = await api.get('/dealers')
        const list = dRes.data as Dealer[]
        setDealers(list)
        if (!isHqUser && user?.dealer_id) {
          setSelectedSenderDealerId(user.dealer_id)
        } else {
          const firstActive = list.find((d) => d.status === 'ACTIVE' && d.wallet?.id)
          if (firstActive) setSelectedSenderDealerId(firstActive.id)
        }
        try {
          const rRes = await api.get('/risk-rules')
          if (rRes.data?.maker_checker_threshold) {
            setThreshold(Number(rRes.data.maker_checker_threshold))
          }
        } catch {
          // Non-admin users keep default 50.000 threshold
        }
      } catch (err: unknown) {
        setError(apiErrorMessage(err, 'Bayi ve cüzdan bilgileri yüklenemedi.'))
      }
    }
    void loadInitial()
  }, [user, isHqUser])

  useEffect(() => {
    const targetDealerId = senderDealer?.id
    if (!targetDealerId) return
    let active = true
    const loadWl = async () => {
      try {
        const wl = await api.get(`/dealers/${targetDealerId}/whitelist`)
        if (active) {
          setWhitelist((wl.data as Whitelist[]).filter((w) => w.is_active))
          setReceiverWalletId('')
        }
      } catch {
        if (active) setWhitelist([])
      }
    }
    void loadWl()
    return () => {
      active = false
    }
  }, [senderDealer?.id])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!senderWallet) {
      setError('Gönderici cüzdan bulunamadı.')
      return
    }
    setError(null)
    setMsg(null)
    setSubmitting(true)
    try {
      const key = crypto.randomUUID()
      const endpoint = isHqUser
        ? `/transfers/hq?sender_wallet_id=${senderWallet.id}`
        : '/transfers'
      const finalDescription = description.trim()
        ? `${purpose} · ${description.trim()}`
        : purpose
      const res = await api.post(
        endpoint,
        {
          receiver_wallet_id: Number(receiverWalletId),
          amount: numAmount,
          description: finalDescription,
        },
        { headers: { 'X-Idempotency-Key': key } }
      )
      const isPending = res.data.status === 'PENDING_APPROVAL'
      setMsg(
        isPending
          ? `İşlem #${res.data.id} oluşturuldu. Tutar ₺${threshold.toLocaleString('tr-TR')} eşiğini aştığı için tutar bloke edildi ve Onay Masası'na iletildi.`
          : `Transfer #${res.data.id} başarıyla tamamlandı. Tutar alıcı şube cüzdanına anında aktarıldı.`
      )
      setAmount('')
      setDescription('')
      window.dispatchEvent(new Event('pg:approvals-changed'))
      const dRes = await api.get('/dealers')
      setDealers(dRes.data)
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Transfer gerçekleştirilemedi.'))
    } finally {
      setSubmitting(false)
    }
  }

  const selectedTargetLabel = useMemo(() => {
    const found = whitelist.find((w) => String(w.target_wallet_id) === receiverWalletId)
    if (!found) return 'Henüz seçilmedi'
    const targetDealer = walletToDealer.get(found.target_wallet_id)
    return targetDealer ? `${targetDealer.name} · ${targetDealer.dealer_code}` : found.alias_name
  }, [whitelist, receiverWalletId, walletToDealer])

  return (
    <div className="space-y-6">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header">
        <p className="kicker">Fon Hareketi</p>
        <h1>B2B Bakiye Transferi</h1>
        <p className="subtitle">
          Yalnızca izinli bayi hesaplarına anlık transfer başlatın. ₺{threshold.toLocaleString('tr-TR')} üzeri işlemler çift onay sürecine yönlendirilir.
        </p>
      </div>

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <strong className="block text-sm font-semibold">İşlem Engellendi</strong>
            <p className="mt-0.5 text-sm leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {msg && (
        <div className="alert-ok">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <strong className="block text-sm font-semibold">İşlem Bildirimi</strong>
            <p className="mt-0.5 text-sm leading-relaxed">{msg}</p>
          </div>
        </div>
      )}

      {/* ══════════ 2-COLUMN FULL-WIDTH LAYOUT ══════════ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_0.85fr] lg:items-start">
        {/* SOL SÜTUN: CÜZDAN + TRANSFER FORMU */}
        <div className="space-y-6">
          {/* WALLET BALANCE CARD */}
          <div className="panel bg-gradient-to-br from-white via-white to-brand-50/30 p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-line pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
                  <Wallet className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-copper-600">
                    Kaynak Bayi Cüzdanı
                  </span>
                  <h3 className="text-base font-bold text-ink-950">
                    {senderDealer ? `${senderDealer.name} · ${senderDealer.dealer_code}` : 'Cüzdan yükleniyor...'}
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="badge-success">
                  <span className="dot dot-active" /> Aktif Cüzdan
                </span>
                <span className="font-mono text-xs text-slate-500">
                  Wallet #{senderWallet?.id ?? '—'}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line/80 bg-white p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Kullanılabilir Bakiye</span>
                <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-ink-950 sm:text-3xl">
                  ₺{Number(senderWallet?.balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </div>
                <p className="mt-1.5 text-xs font-medium text-emerald-700">Anında transfere uygun net sermaye</p>
              </div>

              <div className="rounded-xl border border-line/80 bg-white p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Bloke Tutar</span>
                <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-amber-700 sm:text-3xl">
                  ₺{Number(senderWallet?.reserved_balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </div>
                <p className="mt-1.5 text-xs text-slate-500">Onay masasında bekleyen ayrılmış tutar</p>
              </div>
            </div>
          </div>

          {/* TRANSFER FORM */}
          <form onSubmit={onSubmit} className="panel space-y-5 p-6">
            <div className="border-b border-line pb-4">
              <h2 className="text-base font-bold text-ink-950">Transfer Detayları</h2>
              <p className="mt-1 text-sm text-slate-500">
                Tüm transferler tekil işlem anahtarıyla imzalanır ve değiştirilemez denetim kaydına işlenir.
              </p>
            </div>

            {/* HQ Sender Selector */}
            {isHqUser && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Gönderen Bayi Cüzdanı *
                </label>
                <select
                  className="field text-sm"
                  value={senderDealer?.id ?? ''}
                  onChange={(e) => setSelectedSenderDealerId(Number(e.target.value))}
                  required
                >
                  {activeDealers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} · {d.dealer_code} (₺{Number(d.wallet?.balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Receiver Select */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                İzinli Alıcı Cüzdan *
              </label>
              <select
                className="field text-sm"
                value={receiverWalletId}
                onChange={(e) => setReceiverWalletId(e.target.value)}
                required
              >
                <option value="">
                  {whitelist.length > 0
                    ? 'İzin verilen hedef şube cüzdanını seçin...'
                    : 'Bu şube için aktif izinli alıcı tanımlanmamış'}
                </option>
                {whitelist.map((w) => {
                  const target = walletToDealer.get(w.target_wallet_id)
                  const label = target
                    ? `${target.name} · ${target.dealer_code} (Wallet #${w.target_wallet_id})`
                    : `${w.alias_name} · Wallet #${w.target_wallet_id}`
                  return (
                    <option key={w.id} value={w.target_wallet_id}>
                      {label}
                    </option>
                  )
                })}
              </select>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                Yalnızca bu şube için merkez tarafından onaylanmış güvenli hesaplara transfer yapılabilir.
              </p>
            </div>

            {/* Amount Input */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Transfer Tutarı *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-lg font-bold text-slate-400">
                  ₺
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="0,00"
                  className="field pl-9 text-lg font-bold tabular-nums"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {[10000, 25000, 50000, 75000, 100000].map((quick) => (
                  <button
                    key={quick}
                    type="button"
                    onClick={() => setAmount(String(quick))}
                    className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
                      numAmount === quick
                        ? 'border-brand-600 bg-brand-50 text-brand-800'
                        : 'border-line bg-paper-alt text-slate-600 hover:border-brand-500 hover:text-brand-700'
                    }`}
                  >
                    ₺{quick.toLocaleString('tr-TR')}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Maker-Checker Warning */}
            {isMakerChecker && (
              <div className="alert-warning">
                <Scale className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <strong className="block text-sm font-semibold">Çift Onay Eşiği Aşıldı</strong>
                  <p className="mt-1 text-sm leading-relaxed">
                    Girilen tutar <strong>₺{numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</strong> kurumsal onay eşiğinin üzerindedir. Bakiye bloke edilerek yetkili finans yöneticisinin onayına sunulacaktır.
                  </p>
                </div>
              </div>
            )}

            {/* Transfer Purpose Pills */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Transfer Amacı
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TRANSFER_PURPOSES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPurpose(item)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      purpose === item
                        ? 'border-brand-600 bg-brand-50/70 text-brand-900 shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Fatura / İrsaliye Notu
              </label>
              <input
                className="field text-sm"
                placeholder="Örn: Hafta 48 Mal Tedarik Bedeli / FT-2026-084"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || !senderWallet || !receiverWalletId || numAmount <= 0}
              className="btn-primary w-full py-3.5 text-base"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Transfer İşleniyor...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Send className="h-4 w-4" />
                  {isMakerChecker ? 'Onay Masasına Gönder' : 'Transferi Anında Başlat'}
                </span>
              )}
            </button>
          </form>
        </div>

        {/* SAĞ SÜTUN: CANLI ÖZET + GÜVENLİK DENETİMLERİ */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="panel p-6">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">Canlı İşlem Özeti</span>
            <h3 className="mt-1 font-display text-2xl font-semibold text-ink-950">
              ₺{numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
            </h3>

            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Gönderen</dt>
                <dd className="text-right font-semibold text-ink-950">
                  {senderDealer ? senderDealer.name : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Alıcı Cüzdan</dt>
                <dd className="text-right font-semibold text-ink-950">{selectedTargetLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Transfer Amacı</dt>
                <dd className="text-right font-medium text-slate-700">{purpose}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Onay Akışı</dt>
                <dd>
                  {isMakerChecker ? (
                    <span className="badge-warning">Çift Onay Gerektirir</span>
                  ) : (
                    <span className="badge-success">Anında Aktarım</span>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-line/60 pt-3">
                <dt className="text-slate-500">İşlem Sonrası Bakiye</dt>
                <dd
                  className={`font-bold tabular-nums ${
                    Number(senderWallet?.balance || 0) - numAmount < 0 ? 'text-rose-600' : 'text-ink-950'
                  }`}
                >
                  ₺{Math.max(0, Number(senderWallet?.balance || 0) - numAmount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Kurum İçi İşlem Ücreti</dt>
                <dd className="font-semibold text-emerald-700">₺0,00</dd>
              </div>
            </dl>
          </div>

          <div className="panel space-y-3 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-ink-950">
              <ShieldCheck className="h-5 w-5 text-brand-700" />
              Otomatik Güvenlik Denetimleri
            </div>
            <ul className="space-y-2.5 text-sm leading-6 text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Sıralı satır kilidi ile eşzamanlı işlemlerde eksi bakiye ve kilitlenme önlenir.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Son 10 dakikada en fazla 5 işlem hız limiti anlık olarak denetlenir.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Her talep benzersiz işlem anahtarıyla gönderilerek çifte çekim engellenir.</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
