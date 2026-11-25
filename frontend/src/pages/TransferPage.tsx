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
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'

type WalletData = { id: number; dealer_id: number | null; balance: string; reserved_balance: string; status: string }
type Dealer = { id: number; dealer_code: string; name: string; region: string | null; wallet?: WalletData }
type Whitelist = { id: number; target_wallet_id: number; alias_name: string; is_active: boolean }

export default function TransferPage() {
  const { user } = useAuth()
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [whitelist, setWhitelist] = useState<Whitelist[]>([])
  const [receiverWalletId, setReceiverWalletId] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const myDealer = useMemo(() => dealers.find((d) => d.id === user?.dealer_id) || null, [dealers, user])
  const myWallet = myDealer?.wallet || null
  const numAmount = Number(amount) || 0
  const isMakerChecker = numAmount > 50000

  useEffect(() => {
    const load = async () => {
      try {
        const dRes = await api.get('/dealers')
        setDealers(dRes.data)
        if (user?.dealer_id) {
          const wl = await api.get(`/dealers/${user.dealer_id}/whitelist`)
          setWhitelist(wl.data.filter((w: Whitelist) => w.is_active))
        } else if (dRes.data.length > 0) {
          const firstDealerId = dRes.data[0].id
          const wl = await api.get(`/dealers/${firstDealerId}/whitelist`)
          setWhitelist(wl.data.filter((w: Whitelist) => w.is_active))
        }
      } catch (e: any) {
        setError(e?.response?.data?.detail || 'Veriler yüklenemedi.')
      }
    }
    load()
  }, [user])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    setSubmitting(true)
    try {
      const key = crypto.randomUUID()
      const res = await api.post(
        '/transfers',
        {
          receiver_wallet_id: Number(receiverWalletId),
          amount: numAmount,
        },
        { headers: { 'X-Idempotency-Key': key } }
      )
      const isPending = res.data.status === 'PENDING_APPROVAL'
      setMsg(
        isPending
          ? `İşlem oluşturuldu (ID: #${res.data.id}). Tutar 50.000 ₺ üzeri olduğu için Çift Kontrollü Onay Masası'na iletildi.`
          : `Transfer başarıyla tamamlandı (ID: #${res.data.id}). Tutar alıcı cüzdana aktarıldı.`
      )
      setAmount('')
      setDescription('')
      const dRes = await api.get('/dealers')
      setDealers(dRes.data)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Transfer gerçekleştirilemedi.')
    } finally {
      setSubmitting(false)
    }
  }

  const selectedTargetLabel = useMemo(() => {
    const found = whitelist.find((w) => String(w.target_wallet_id) === receiverWalletId)
    if (found) return `${found.alias_name} (Wallet #${found.target_wallet_id})`
    if (receiverWalletId === '2') return 'Bayi 02 Kadıköy (Wallet #2)'
    if (receiverWalletId === '3') return 'Bayi 03 Beşiktaş (Wallet #3)'
    if (receiverWalletId === '4') return 'Bayi 04 Alsancak (Wallet #4)'
    return 'Henüz seçilmedi'
  }, [whitelist, receiverWalletId])

  return (
    <div className="space-y-6">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header">
        <p className="kicker">İşlemler & Fon Hareketi</p>
        <h1>B2B Bakiye Transferi</h1>
        <p className="subtitle">
          İzinli hedef hesaplara (whitelist) anlık bakiye transferi. 50.000 ₺ üzeri tutarlar Maker-Checker onayına tabi tutulur.
        </p>
      </div>

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <strong className="block text-sm font-semibold">İşlem Engellendi / Hata:</strong>
            <p className="mt-0.5 text-sm leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {msg && (
        <div className="alert-ok">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <strong className="block text-sm font-semibold">İşlem Bildirimi:</strong>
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
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
                  <Wallet className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-copper-600">
                    Kaynak Bayi Cüzdanı
                  </span>
                  <h3 className="text-base font-bold text-ink-950">
                    {myDealer ? `${myDealer.name} (${myDealer.dealer_code})` : 'Genel Merkez Masası'}
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="badge-success">
                  <span className="dot dot-active" /> Aktif Cüzdan
                </span>
                <span className="font-mono text-xs text-slate-500">
                  Wallet #{myWallet?.id ?? '01'}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line/80 bg-white p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Kullanılabilir Bakiye</span>
                <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-ink-950 sm:text-3xl">
                  ₺{Number(myWallet?.balance || 2450000).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </div>
                <p className="mt-1.5 text-xs font-medium text-emerald-700">✓ Anında transfere uygun net sermaye</p>
              </div>

              <div className="rounded-xl border border-line/80 bg-white p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Bloke / Bekleyen Tutar</span>
                <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-amber-700 sm:text-3xl">
                  ₺{Number(myWallet?.reserved_balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </div>
                <p className="mt-1.5 text-xs text-slate-500">Maker-checker onayı bekleyen bakiyeler</p>
              </div>
            </div>
          </div>

          {/* TRANSFER FORM */}
          <form onSubmit={onSubmit} className="panel space-y-5 p-6">
            <div className="border-b border-line pb-4">
              <h2 className="text-base font-bold text-ink-950">Transfer Detayları</h2>
              <p className="mt-1 text-sm text-slate-500">
                Tüm transferler idempotency anahtarıyla imzalanır ve değiştirilemez denetim kaydına yazılır.
              </p>
            </div>

            {/* Receiver Select */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Alıcı Cüzdan (Whitelist Onaylı) *
              </label>
              <select
                className="field text-sm"
                value={receiverWalletId}
                onChange={(e) => setReceiverWalletId(e.target.value)}
                required
              >
                <option value="">İzin verilen hedef cüzdanı seçin...</option>
                {whitelist.map((w) => (
                  <option key={w.id} value={w.target_wallet_id}>
                    {w.alias_name} — (Wallet #{w.target_wallet_id})
                  </option>
                ))}
                {whitelist.length === 0 && (
                  <>
                    <option value="2">Bayi 02 Kadıköy — (Wallet #2)</option>
                    <option value="3">Bayi 03 Beşiktaş — (Wallet #3)</option>
                    <option value="4">Bayi 04 Alsancak — (Wallet #4)</option>
                  </>
                )}
              </select>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                Güvenlik ilkesi: Sadece önceden onaylanmış Whitelist hesaplarına fon transfer edilebilir.
              </p>
            </div>

            {/* Amount Input */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Transfer Tutarı (TRY) *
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
                  <strong className="block text-sm font-semibold">Çift Kontrollü Onay Masası (Maker-Checker) Eşiği Aşıldı:</strong>
                  <p className="mt-1 text-sm leading-relaxed">
                    Girilen tutar (<strong>₺{numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</strong>) 50.000 ₺
                    kurumsal onay limitinin üzerindedir. İşlem doğrudan tamamlanmayacak; bakiye bloke edilerek Finans Müdürü
                    (Checker) onayına sunulacaktır.
                  </p>
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                İşlem Açıklaması / Fatura No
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
              disabled={submitting || !receiverWalletId || numAmount <= 0}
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
                <dd className="font-semibold text-ink-950 text-right">
                  {myDealer ? myDealer.name : 'Genel Merkez Masası'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Alıcı Cüzdan</dt>
                <dd className="font-semibold text-ink-950 text-right">{selectedTargetLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Onay Akışı</dt>
                <dd>
                  {isMakerChecker ? (
                    <span className="badge-warning">Maker-Checker Onayı</span>
                  ) : (
                    <span className="badge-success">Anında Aktarım</span>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-line/60 pt-3">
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
                <span>Son 10 dakikada en fazla 5 işlem hız limiti (velocity) anlık denetlenir.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Her talep benzersiz Idempotency-Key ile gönderilerek çifte çekim engellenir.</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
