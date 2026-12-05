import { FormEvent, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Scale,
  Send,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react'
import api, { apiErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import KpiStatGrid from '../components/KpiStatGrid'

type WalletData = { id: number; dealer_id: number | null; balance: string; reserved_balance: string; status: string }
type Dealer = { id: number; dealer_code: string; name: string; region: string | null; status: string; wallet?: WalletData }
type Whitelist = { id: number; target_wallet_id: number; alias_name: string; is_active: boolean }

const TRANSFER_PURPOSES = [
  'Stok / Mal Aktarımı',
  'Bölge Bütçe Desteği',
  'Dağıtım Havuzu Ödemesi',
  'Merkez Mahsuplaşma',
]

function formatTRY(value: number) {
  return `₺${value.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function TransferPage() {
  const { user } = useAuth()
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [selectedSenderDealerId, setSelectedSenderDealerId] = useState<number | null>(null)
  const [whitelist, setWhitelist] = useState<Whitelist[]>([])
  const [threshold, setThreshold] = useState<number>(50000)
  const [maxSingle, setMaxSingle] = useState<number>(100000)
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
  const availableBalance = Number(senderWallet?.balance || 0)
  const reservedBalance = Number(senderWallet?.reserved_balance || 0)
  const numAmount = Number(amount) || 0
  const remainingBalance = availableBalance - numAmount
  const isInsufficient = numAmount > availableBalance
  const isOverSingleLimit = numAmount > maxSingle
  const isMakerChecker = numAmount > threshold && !isOverSingleLimit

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
          if (rRes.data?.maker_checker_threshold) setThreshold(Number(rRes.data.maker_checker_threshold))
          if (rRes.data?.max_single_amount) setMaxSingle(Number(rRes.data.max_single_amount))
        } catch {
          // Non-admin users keep default limits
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

  const selectedTargetLabel = useMemo(() => {
    const found = whitelist.find((w) => String(w.target_wallet_id) === receiverWalletId)
    if (!found) return 'Alıcı seçilmedi'
    const targetDealer = walletToDealer.get(found.target_wallet_id)
    return targetDealer ? `${targetDealer.name} (${targetDealer.dealer_code})` : found.alias_name
  }, [whitelist, receiverWalletId, walletToDealer])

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
          ? `İşlem #${res.data.id} oluşturuldu. Tutar ${formatTRY(threshold)} eşiğini aştığı için bloke edildi ve Onay Masası'na iletildi.`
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

  return (
    <div className="space-y-6">
      {/* Unified 3-Card KPI Strip */}
      <KpiStatGrid
        items={[
          {
            label: 'KULLANILABİLİR BAKİYE',
            value: formatTRY(availableBalance),
            sublabel: senderDealer ? `${senderDealer.name} · ${senderDealer.dealer_code}` : 'Kaynak cüzdan',
            icon: Wallet,
            tone: 'ink',
          },
          {
            label: 'İŞLEM SONRASI TAHMİNİ',
            value: numAmount > 0 ? formatTRY(remainingBalance) : formatTRY(availableBalance),
            sublabel: isInsufficient ? 'Yetersiz bakiye!' : 'Transfer sonrası net kalan',
            icon: ShieldCheck,
            tone: isInsufficient ? 'rose' : 'brand',
          },
          {
            label: 'BLOKE BAKİYE',
            value: formatTRY(reservedBalance),
            sublabel: `Çift onay eşiği: ${formatTRY(threshold)}`,
            icon: Scale,
            tone: 'copper',
          },
        ]}
      />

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

      {/* 2-Column Fintech Transfer Cockpit */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* LEFT: TRANSFER FORM (7/12) */}
        <form onSubmit={onSubmit} className="panel p-6 space-y-5 lg:col-span-7">
          {/* Visual Route Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper/70 px-4 py-3 text-xs">
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Gönderen</span>
              <span className="block truncate font-bold text-ink-950">
                {senderDealer ? `${senderDealer.name} (${senderDealer.dealer_code})` : '—'}
              </span>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 text-right">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Alıcı (Whitelist)</span>
              <span className="block truncate font-bold text-brand-700">{selectedTargetLabel}</span>
            </div>
          </div>

          {/* Sender + Receiver Row */}
          <div className={`grid grid-cols-1 gap-4 ${isHqUser ? 'sm:grid-cols-2' : ''}`}>
            {isHqUser && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Gönderen Bayi Cüzdanı *
                </label>
                <select
                  className="field text-sm cursor-pointer"
                  value={senderDealer?.id ?? ''}
                  onChange={(e) => setSelectedSenderDealerId(Number(e.target.value))}
                  required
                >
                  {activeDealers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} · {d.dealer_code} ({formatTRY(Number(d.wallet?.balance || 0))})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                İzinli Alıcı Cüzdan *
              </label>
              <select
                className="field text-sm cursor-pointer"
                value={receiverWalletId}
                onChange={(e) => setReceiverWalletId(e.target.value)}
                required
              >
                <option value="">
                  {whitelist.length > 0 ? 'İzinli hedef şube seçin...' : 'Tanımlı izinli alıcı yok'}
                </option>
                {whitelist.map((w) => {
                  const target = walletToDealer.get(w.target_wallet_id)
                  const label = target
                    ? `${target.name} · ${target.dealer_code}`
                    : `${w.alias_name} · #${w.target_wallet_id}`
                  return (
                    <option key={w.id} value={w.target_wallet_id}>
                      {label}
                    </option>
                  )
                })}
              </select>
            </div>
          </div>

          {/* Amount + Quick Presets */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Transfer Tutarı (TRY) *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-xl font-bold text-slate-400">
                ₺
              </span>
              <input
                type="number"
                step="0.01"
                min="1"
                placeholder="0,00"
                className="field pl-10 text-xl font-bold tabular-nums"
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
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    numAmount === quick
                      ? 'border-brand-700 bg-brand-700 text-white'
                      : 'border-line bg-paper text-ink-800 hover:border-brand-500'
                  }`}
                >
                  ₺{quick.toLocaleString('tr-TR')}
                </button>
              ))}
            </div>
          </div>

          {/* Purpose + Description */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Transfer Amacı
              </label>
              <select
                className="field text-sm cursor-pointer"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              >
                {TRANSFER_PURPOSES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Ek Açıklama (İsteğe Bağlı)
              </label>
              <input
                type="text"
                maxLength={140}
                placeholder="Fatura / sevk no..."
                className="field text-sm"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || !receiverWalletId || numAmount <= 0 || isInsufficient || isOverSingleLimit}
            className="btn-primary w-full py-3.5 text-sm font-semibold"
          >
            <Send className="h-4 w-4" />
            {submitting
              ? 'İşleniyor...'
              : isMakerChecker
                ? `Onay Masasına Gönder (${formatTRY(numAmount)})`
                : numAmount > 0
                  ? `Transferi Tamamla (${formatTRY(numAmount)})`
                  : 'Transferi Başlat'}
          </button>
        </form>

        {/* RIGHT: LIVE PRE-FLIGHT RISK CHECK (5/12) */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="panel p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h2 className="text-sm font-bold text-ink-950">Canlı İşlem Ön Kontrolü</h2>
                <p className="text-xs text-slate-500">Göndermeden önce risk ve limit denetimi</p>
              </div>
              <Lock className="h-4 w-4 text-brand-700" />
            </div>

            <div className="space-y-2.5 text-xs">
              {/* Check 1: Balance */}
              <div className="flex items-center justify-between rounded-xl border border-line bg-paper/50 px-3.5 py-2.5">
                <span className="font-medium text-ink-800">Bakiye Yeterliliği</span>
                {numAmount <= 0 ? (
                  <span className="text-slate-400">Tutar bekleniyor</span>
                ) : isInsufficient ? (
                  <span className="inline-flex items-center gap-1 font-bold text-rose-600">
                    <XCircle className="h-3.5 w-3.5" /> Yetersiz
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Uygun
                  </span>
                )}
              </div>

              {/* Check 2: Single Limit */}
              <div className="flex items-center justify-between rounded-xl border border-line bg-paper/50 px-3.5 py-2.5">
                <span className="font-medium text-ink-800">Tekil Limit ({formatTRY(maxSingle)})</span>
                {numAmount <= 0 ? (
                  <span className="text-slate-400">—</span>
                ) : isOverSingleLimit ? (
                  <span className="inline-flex items-center gap-1 font-bold text-rose-600">
                    <XCircle className="h-3.5 w-3.5" /> Limit Aşımı
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Sınır İçinde
                  </span>
                )}
              </div>

              {/* Check 3: Approval Route */}
              <div className="flex items-center justify-between rounded-xl border border-line bg-paper/50 px-3.5 py-2.5">
                <span className="font-medium text-ink-800">Onay Rotası</span>
                {numAmount <= 0 ? (
                  <span className="text-slate-400">—</span>
                ) : isMakerChecker ? (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                    <Scale className="h-3.5 w-3.5" /> Maker–Checker Onayı
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Anında Aktarım
                  </span>
                )}
              </div>

              {/* Check 4: Whitelist */}
              <div className="flex items-center justify-between rounded-xl border border-line bg-paper/50 px-3.5 py-2.5">
                <span className="font-medium text-ink-800">İzinli Alıcı (Whitelist)</span>
                {receiverWalletId ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Doğrulandı
                  </span>
                ) : (
                  <span className="text-slate-400">Alıcı seçin</span>
                )}
              </div>
            </div>
          </div>

          {/* 3-Step Execution Flow */}
          <div className="panel p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Güvenlik & Defter Akışı</h3>
            <ol className="space-y-2.5 text-xs text-slate-600">
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-700">1</span>
                <span>Otomatik <code className="font-mono text-[11px]">X-Idempotency-Key</code> ile çifte çekim engellenir.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-700">2</span>
                <span>Cüzdanlar sıralı satır kilidiyle (<code className="font-mono text-[11px]">FOR UPDATE</code>) kilitlenerek eksi bakiye ve deadlock önlenir.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-700">3</span>
                <span>Hareket silinemez muhasebe defterine ve <code className="font-mono text-[11px]">SHA-256</code> denetim zincirine işlenir.</span>
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  )
}
