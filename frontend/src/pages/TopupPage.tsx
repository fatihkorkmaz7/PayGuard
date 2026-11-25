import { FormEvent, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  Shield,
  ShieldCheck,
  Wifi,
} from 'lucide-react'
import api, { apiErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'

type DealerOption = {
  id: number
  dealer_code: string
  name: string
  status: string
  wallet?: { id: number; balance: string }
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export default function TopupPage() {
  const { user } = useAuth()
  const [dealers, setDealers] = useState<DealerOption[]>([])
  const [walletId, setWalletId] = useState('')
  const [amount, setAmount] = useState('25000')
  const [cardHolder, setCardHolder] = useState('FATİH KORKMAZ')
  const [cardNumber, setCardNumber] = useState('5421 8840 3102 9824')
  const [cardExpiry, setCardExpiry] = useState('08/28')
  const [cardCvv, setCardCvv] = useState('842')
  const [cvvFocused, setCvvFocused] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [open3DModal, setOpen3DModal] = useState(false)
  const [smsCode, setSmsCode] = useState('482910')

  const loadDealers = async () => {
    try {
      const res = await api.get('/dealers')
      const activeList = (res.data as DealerOption[]).filter((d) => d.status === 'ACTIVE' && d.wallet?.id)
      setDealers(activeList)
      setWalletId((current) => {
        if (current) return current
        if (user?.dealer_id) {
          const own = activeList.find((d) => d.id === user.dealer_id)
          if (own?.wallet?.id) return String(own.wallet.id)
        }
        return activeList[0]?.wallet?.id ? String(activeList[0].wallet.id) : ''
      })
    } catch {
      setWalletId((current) => current || '1')
    }
  }

  useEffect(() => {
    void loadDealers()
  }, [user])

  const selectedDealer = useMemo(
    () => dealers.find((d) => String(d.wallet?.id) === walletId) || null,
    [dealers, walletId]
  )

  const cardBrand = useMemo(() => {
    const clean = cardNumber.replace(/\D/g, '')
    if (clean.startsWith('4')) return 'VISA'
    if (clean.startsWith('9')) return 'TROY'
    return 'MASTERCARD'
  }, [cardNumber])

  const numAmount = Number(amount) || 0
  const currentBalance = Number(selectedDealer?.wallet?.balance || 0)
  const projectedBalance = currentBalance + numAmount

  const handleStartPayment = (e: FormEvent) => {
    e.preventDefault()
    setMsg(null)
    setError(null)
    setOpen3DModal(true)
  }

  const confirm3DSecure = async () => {
    setOpen3DModal(false)
    setLoading(true)
    setError(null)
    try {
      const key = crypto.randomUUID()
      const res = await api.post(
        `/wallets/${walletId}/topup`,
        { amount: numAmount },
        { headers: { 'X-Idempotency-Key': key } }
      )
      setMsg(
        `Bakiye yüklendi. İşlem #${res.data.id} ile ${selectedDealer?.name || `Wallet #${walletId}`} cüzdanına ₺${numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} aktarıldı.`
      )
      await loadDealers()
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'Bakiye yükleme işlemi başarısız oldu.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header">
        <p className="kicker">Bakiye İkmali</p>
        <h1>Sanal POS ile Bakiye Yükleme</h1>
        <p className="subtitle">
          Kurumsal kredi kartı ve 3D Secure doğrulamasıyla bayi cüzdanlarına anlık bakiye yükleyin.
        </p>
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

      {/* ══════════ TWO COLUMN CARD / FORM ══════════ */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.2fr_0.95fr]">
        {/* SOL: ÖDEME FORMU */}
        <form onSubmit={handleStartPayment} className="panel space-y-5 p-6">
          <div className="border-b border-line pb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink-950">
              <CreditCard className="h-5 w-5 text-brand-700" />
              Ödeme ve Hedef Şube Bilgileri
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              İşlemler PCI-DSS ve 3D Secure 2.0 güvenlik standartlarında yürütülür.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Hedef Şube Cüzdanı *
            </label>
            <select
              className="field text-sm"
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
              disabled={!!user?.dealer_id}
              required
            >
              <option value="">Bakiye yüklenecek şubeyi seçin...</option>
              {dealers.map((d) => (
                <option key={d.id} value={d.wallet!.id}>
                  {d.name} · {d.dealer_code} (₺{Number(d.wallet!.balance).toLocaleString('tr-TR', { minimumFractionDigits: 2 })})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Yüklenecek Tutar *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-lg font-bold text-slate-400">
                ₺
              </span>
              <input
                type="number"
                min="1"
                step="0.01"
                className="field pl-9 text-lg font-bold tabular-nums"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {[5000, 10000, 25000, 50000, 100000].map((quick) => (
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

          <div className="border-t border-line pt-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Kurumsal Kart Bilgileri
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-600">
                {cardBrand}
              </span>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Kart Üzerindeki İsim</label>
                <input
                  className="field text-sm uppercase"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Kart Numarası</label>
                <input
                  className="field font-mono text-sm tracking-wider"
                  inputMode="numeric"
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Son Kullanma Tarihi</label>
                  <input
                    className="field font-mono text-sm"
                    inputMode="numeric"
                    maxLength={5}
                    placeholder="AA/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">CVV Güvenlik Kodu</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={3}
                    className="field font-mono text-sm"
                    value={cardCvv}
                    onFocus={() => setCvvFocused(true)}
                    onBlur={() => setCvvFocused(false)}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !walletId || numAmount <= 0}
            className="btn-primary w-full py-3.5 text-base"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                POS İle İletişim Kuruluyor...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <ShieldCheck className="h-5 w-5" />
                3D Secure İle ₺{numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} Yükle
              </span>
            )}
          </button>
        </form>

        {/* SAĞ: GERÇEKÇİ KURUMSAL KART + BAKİYE ÖZETİ + GÜVENLİK */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          {/* Interactive Front/Back Corporate Card */}
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#0e1726] via-[#153c33] to-[#234d42] p-7 text-white shadow-[0_24px_60px_-20px_rgba(12,17,24,0.48)] ring-1 ring-white/10">
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-copper-500/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-emerald-400/15 blur-2xl" />

            {!cvvFocused ? (
              <div className="relative">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-display text-xl font-semibold tracking-tight text-white">PayGuard</span>
                    <span className="ml-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300/90">
                      Corporate
                    </span>
                  </div>
                  <Wifi className="h-5 w-5 rotate-90 text-white/60" />
                </div>

                {/* Metallic EMV Chip */}
                <div className="my-7 flex items-center justify-between">
                  <div className="relative h-10 w-14 overflow-hidden rounded-lg border border-amber-200/40 bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 shadow-inner">
                    <span className="absolute inset-x-0 top-1/2 h-px bg-amber-900/30" />
                    <span className="absolute inset-y-0 left-1/3 w-px bg-amber-900/30" />
                    <span className="absolute inset-y-0 right-1/3 w-px bg-amber-900/30" />
                  </div>
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider text-white/90">
                    B2B TREASURY
                  </span>
                </div>

                <div className="font-mono text-xl font-medium tracking-[0.22em] text-white sm:text-[22px]">
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>

                <div className="mt-7 flex items-end justify-between">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                      KART SAHİBİ
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold uppercase tracking-wider text-white/95">
                      {cardHolder || 'AD SOYAD'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                      GEÇERLİLİK
                    </span>
                    <span className="mt-0.5 block font-mono text-sm font-semibold text-white/95">
                      {cardExpiry || 'AA/YY'}
                    </span>
                  </div>
                  <div className="flex items-center">
                    {cardBrand === 'MASTERCARD' ? (
                      <div className="flex items-center">
                        <span className="h-7 w-7 rounded-full bg-rose-500/90" />
                        <span className="-ml-3 h-7 w-7 rounded-full bg-amber-400/90" />
                      </div>
                    ) : (
                      <span className="font-display text-lg font-bold italic tracking-wider text-white">
                        {cardBrand}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative py-2">
                <div className="-mx-7 mb-6 h-11 bg-slate-950/85" />
                <div className="flex items-center justify-between gap-4 rounded-xl bg-white/10 px-4 py-3">
                  <span className="text-xs uppercase tracking-widest text-white/60">GÜVENLİK KODU</span>
                  <span className="rounded-md bg-white px-3 py-1 font-mono text-sm font-bold tracking-widest text-slate-900">
                    {cardCvv || '•••'}
                  </span>
                </div>
                <p className="mt-6 text-xs leading-5 text-white/60">
                  CVV güvenlik kodu yalnızca tek seferlik 3D Secure banka doğrulaması için kullanılır ve sistemde saklanmaz.
                </p>
              </div>
            )}
          </div>

          {/* Live Balance Impact Preview */}
          <div className="panel p-5">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">Yükleme Sonrası Özet</span>
            <dl className="mt-3.5 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Hedef Şube</dt>
                <dd className="font-semibold text-ink-950 text-right">
                  {selectedDealer ? selectedDealer.name : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Mevcut Bakiye</dt>
                <dd className="font-semibold tabular-nums text-slate-700">
                  ₺{currentBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Yüklenecek Tutar</dt>
                <dd className="font-semibold tabular-nums text-emerald-700">
                  +₺{numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-line pt-2.5">
                <dt className="font-semibold text-ink-950">Yeni Şube Bakiyesi</dt>
                <dd className="font-display text-lg font-bold tabular-nums text-ink-950">
                  ₺{projectedBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </dd>
              </div>
            </dl>
          </div>

          {/* Security Standards */}
          <div className="panel space-y-3 p-5">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Shield className="h-4 w-4 text-brand-700" />
              Sanal POS Güvenlik Standartları
            </h3>
            <div className="space-y-2.5 text-sm leading-6 text-slate-600">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-brand-600" />
                <span>Tekil işlem anahtarıyla çift basımda mükerrer çekim tamamen engellenir.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-brand-600" />
                <span>3D Secure onayı veritabanı kilidi dışında çalışarak yüksek hız korunur.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-brand-600" />
                <span>Yüklenen her kuruş çift kayıtlı deftere işlenir ve gün sonu mutabakatına girer.</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ══════════ 3D SECURE MODAL ══════════ */}
      {open3DModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-950/65 p-4 backdrop-blur-sm">
          <div className="panel w-full max-w-md p-6 shadow-elevated animate-scale-in">
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-brand-700" />
                <span className="text-base font-bold text-ink-950">Banka 3D Secure Doğrulama</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen3DModal(false)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-700"
              >
                Kapat
              </button>
            </div>

            <p className="mb-4 text-sm leading-6 text-slate-600">
              <strong>{selectedDealer?.name || 'Seçili Şube'}</strong> cüzdanına{' '}
              <strong>₺{numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</strong> tutarında
              bakiye yüklemesini onaylamak için SMS doğrulama kodunu girin.
            </p>

            <div className="mb-4 space-y-1.5 rounded-xl border border-line bg-paper-alt p-4 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>İşyeri:</span>
                <span className="font-semibold text-ink-950">PayGuard Kurumsal POS</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Kart:</span>
                <span className="font-mono font-semibold text-ink-950">•••• {cardNumber.replace(/\D/g, '').slice(-4) || '9824'}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Tutar:</span>
                <span className="font-bold text-brand-700">₺{numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              SMS Onay Kodu
            </label>
            <input
              className="field text-center font-mono text-lg font-bold tracking-[0.35em]"
              maxLength={6}
              value={smsCode}
              onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setOpen3DModal(false)}
                className="btn-ghost flex-1 py-2.5 text-sm"
              >
                İptal Et
              </button>
              <button
                type="button"
                onClick={confirm3DSecure}
                className="btn-primary flex-1 py-2.5 text-sm"
              >
                Onayla ve Yükle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
