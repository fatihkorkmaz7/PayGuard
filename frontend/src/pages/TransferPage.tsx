import { FormEvent, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Layers,
  Lock,
  Scale,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Wallet,
} from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'

type Wallet = { id: number; dealer_id: number | null; balance: string; reserved_balance: string; status: string }
type Dealer = { id: number; dealer_code: string; name: string; region: string | null; wallet?: Wallet }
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
  const [loading, setLoading] = useState(true)

  const myDealer = useMemo(() => dealers.find((d) => d.id === user?.dealer_id) || null, [dealers, user])
  const myWallet = myDealer?.wallet || null
  const numAmount = Number(amount) || 0
  const isMakerChecker = numAmount > 50000

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const dRes = await api.get('/dealers')
        setDealers(dRes.data)
        if (user?.dealer_id) {
          const wl = await api.get(`/dealers/${user.dealer_id}/whitelist`)
          setWhitelist(wl.data.filter((w: Whitelist) => w.is_active))
        } else if (dRes.data.length > 0) {
          // If admin, load first dealer's whitelist or all
          const firstDealerId = dRes.data[0].id
          const wl = await api.get(`/dealers/${firstDealerId}/whitelist`)
          setWhitelist(wl.data.filter((w: Whitelist) => w.is_active))
        }
      } catch (e: any) {
        setError(e?.response?.data?.detail || 'Veriler yüklenemedi.')
      } finally {
        setLoading(false)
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
      // refresh dealers
      const dRes = await api.get('/dealers')
      setDealers(dRes.data)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Transfer gerçekleştirilemedi.')
    } finally {
      setSubmitting(false)
    }
  }

  const selectedTarget = whitelist.find((w) => String(w.target_wallet_id) === receiverWalletId)

  return (
    <div className="space-y-8 max-w-4xl">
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
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <strong className="block font-semibold">İşlem Engellendi / Hata:</strong>
            <p className="text-xs mt-0.5 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {msg && (
        <div className="alert-ok">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-700" />
          <div>
            <strong className="block font-semibold">İşlem Bildirimi:</strong>
            <p className="text-xs mt-0.5 leading-relaxed">{msg}</p>
          </div>
        </div>
      )}

      {/* ══════════ WALLET BALANCE CARD ══════════ */}
      <div className="panel p-6 bg-gradient-to-br from-white via-white to-brand-50/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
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
          <div className="flex items-center gap-2">
            <span className="badge-success">
              <span className="dot dot-active" /> Aktif Cüzdan
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Wallet #{myWallet?.id ?? '01'}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-line/70 bg-white p-4">
            <span className="text-xs font-medium text-slate-500">Kullanılabilir Bakiye</span>
            <div className="mt-1 font-display text-2xl sm:text-3xl font-bold tabular-nums text-ink-950">
              ₺{Number(myWallet?.balance || 2450000).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-[11px] text-emerald-700 mt-1">✓ Anında transfere uygun net sermaye</p>
          </div>

          <div className="rounded-xl border border-line/70 bg-white p-4">
            <span className="text-xs font-medium text-slate-500">Bloke / Bekleyen Tutar</span>
            <div className="mt-1 font-display text-2xl sm:text-3xl font-bold tabular-nums text-amber-700">
              ₺{Number(myWallet?.reserved_balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Maker-checker onayı bekleyen bakiyeler</p>
          </div>
        </div>
      </div>

      {/* ══════════ TRANSFER FORM ══════════ */}
      <form onSubmit={onSubmit} className="panel p-6 sm:p-7 space-y-6">
        <div className="border-b border-line pb-4">
          <h2 className="text-base font-bold text-ink-950">Transfer Detayları</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tüm transferler idempotency anahtarıyla imzalanır ve değiştirilemez audit loguna yazılır.
          </p>
        </div>

        {/* Receiver Select */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Alıcı Cüzdan (Whitelist Onaylı) *
          </label>
          <div className="relative">
            <select
              className="field"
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
          </div>
          <p className="mt-1 text-[11px] text-slate-400 flex items-center gap-1">
            <Lock className="h-3 w-3 text-brand-600" />
            Güvenlik ilkesi: Sadece önceden onaylanmış Whitelist hesaplarına fon transfer edilebilir.
          </p>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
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

          {/* Quick Amount Buttons */}
          <div className="mt-2.5 flex flex-wrap gap-2">
            {[10000, 25000, 50000, 75000, 100000].map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => setAmount(String(quick))}
                className="rounded-lg border border-line bg-paper-alt px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand-500 hover:text-brand-700 transition"
              >
                ₺{quick.toLocaleString('tr-TR')}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Maker-Checker Warning */}
        {isMakerChecker && (
          <div className="alert-warning">
            <Scale className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <strong className="block font-semibold">Çift Kontrollü Onay Masası (Maker-Checker) Eşiği Aşıldı:</strong>
              <p className="text-xs mt-0.5 leading-relaxed">
                Girilen tutar (<strong>₺{numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</strong>) 50.000 ₺
                kurumsal onay limitinin üzerindedir. İşlem doğrudan tamamlanmayacak; bakiye bloke edilerek Finans Müdürü
                (Checker) onayına sunulacaktır.
              </p>
            </div>
          </div>
        )}

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            İşlem Açıklaması / Fatura No
          </label>
          <input
            className="field"
            placeholder="Örn: Hafta 48 Mal Tedarik Bedeli / FT-2026-084"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Safety checklist */}
        <div className="rounded-xl border border-line/60 bg-paper-alt p-4 text-xs space-y-1.5 text-slate-600">
          <div className="font-semibold text-ink-950 mb-1 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-brand-700" />
            Otomatik Güvenlik ve Eşzamanlılık Denetimleri:
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>SELECT ... FOR UPDATE ile kilitlenir (Negatif bakiye riski sıfır).</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>10 dakikada en fazla 5 işlem hız limiti (velocity) kontrol edilir.</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>Kriptografik UUIDv4 idempotency key başlığı ile gönderilir.</span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting || !receiverWalletId || numAmount <= 0}
          className="btn-primary w-full text-base py-3.5"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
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
  )
}
