import { FormEvent, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  HelpCircle,
  Lock,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sparkles,
  Wallet,
  Zap,
} from 'lucide-react'
import api from '../api/client'

export default function TopupPage() {
  const [walletId, setWalletId] = useState('1')
  const [amount, setAmount] = useState('25000')
  const [cardHolder, setCardHolder] = useState('FATİH KORKMAZ')
  const [cardNumber, setCardNumber] = useState('5421 •••• •••• 9824')
  const [cardExpiry, setCardExpiry] = useState('08/28')
  const [cardCvv, setCardCvv] = useState('•••')
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [open3DModal, setOpen3DModal] = useState(false)
  const [smsCode, setSmsCode] = useState('123456')

  const handleStartPayment = (e: FormEvent) => {
    e.preventDefault()
    setMsg(null)
    setError(null)
    setOpen3DModal(true)
  }

  const confirm3DSecure = async () => {
    setOpen3DModal(false)
    setLoading(true)
    try {
      const key = crypto.randomUUID()
      const res = await api.post(
        `/wallets/${walletId}/topup`,
        { amount: Number(amount) },
        { headers: { 'X-Idempotency-Key': key } }
      )
      setMsg(
        `Bakiye başarıyla yüklendi! Transfer #${res.data.id} referans kodu ile ₺${Number(
          amount
        ).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} tutar cüzdana aktarıldı.`
      )
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Bakiye yükleme işlemi başarısız oldu.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header">
        <p className="kicker">Ödeme Geçidi & Bakiye İkmali</p>
        <h1>Sanal POS ile Cüzdan Yükleme</h1>
        <p className="subtitle">
          Kurumsal kredi kartı ve 3D Secure güvencesiyle anlık bayi cüzdanı bakiye yükleme işlemi.
        </p>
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

      {/* ══════════ TWO COLUMN CARD / FORM ══════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-start">
        {/* Form Panel */}
        <form onSubmit={handleStartPayment} className="panel p-6 sm:p-7 space-y-5">
          <div className="border-b border-line pb-4">
            <h2 className="text-base font-bold text-ink-950 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-brand-700" />
              Ödeme ve Hedef Cüzdan Bilgileri
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              İşlemler PCI-DSS ve 3D Secure 2.0 standartlarında yürütülür.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Hedef Cüzdan ID *
            </label>
            <input
              className="field font-mono"
              placeholder="Örn: 1"
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Yüklenecek Tutar (TRY) *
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

            {/* Quick Chips */}
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[5000, 10000, 25000, 50000, 100000].map((quick) => (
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

          <div className="pt-2 border-t border-line">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Kart Bilgileri (Sanal POS Simülatörü)
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Kart Üzerindeki İsim</label>
                <input
                  className="field uppercase"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Kart Numarası</label>
                <input
                  className="field font-mono"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Son Kullanma (AA/YY)</label>
                  <input
                    className="field font-mono"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">CVV Güvenlik Kodu</label>
                  <input
                    type="password"
                    maxLength={3}
                    className="field font-mono"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !walletId || Number(amount) <= 0}
            className="btn-primary w-full text-base py-3.5"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                POS İle İletişim Kuruluyor...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                3D Secure İle ₺{Number(amount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} Yükle
              </span>
            )}
          </button>
        </form>

        {/* Visual Realistic Credit Card */}
        <div className="space-y-6">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-tr from-ink-950 via-brand-900 to-copper-600 p-7 text-white shadow-elevated">
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-bold tracking-tight">PayGuard Business</span>
              <span className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-mono tracking-widest">
                CORPORATE
              </span>
            </div>

            <div className="my-8 flex items-center justify-between">
              <div className="flex h-10 w-14 rounded-lg bg-amber-400/80 shadow-inner" />
              <Zap className="h-6 w-6 text-white/50" />
            </div>

            <div className="font-mono text-xl tracking-[0.25em] font-medium text-white/95">
              {cardNumber || '•••• •••• •••• ••••'}
            </div>

            <div className="mt-6 flex items-end justify-between text-xs">
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-white/50">KART SAHİBİ</span>
                <span className="font-semibold uppercase tracking-wider">{cardHolder || 'AD SOYAD'}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-white/50">GEÇERLİLİK</span>
                <span className="font-mono font-semibold">{cardExpiry || 'AA/YY'}</span>
              </div>
            </div>
          </div>

          {/* Security Features Accordion/List */}
          <div className="panel p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand-700" />
              Sanal POS Güvenlik Standartları
            </h3>

            <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" />
                <span><strong>Idempotency Garantisi:</strong> Aynı istek iki kez basılsa dahi mükerrer tahsilat yapılmaz.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" />
                <span><strong>Anlık Ledger Kaydı:</strong> Başarılı yükleme çift kayıtlı muhasebe defterine CREDIT olarak düşer.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" />
                <span><strong>Mutabakat Bütünlüğü:</strong> Yüklenen her kuruş gün sonu denetiminde cüzdanla eşleştirilir.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════ 3D SECURE MODAL SIMULATION ══════════ */}
      {open3DModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/70 backdrop-blur-sm p-4">
          <div className="panel max-w-md w-full p-6 shadow-elevated animate-scale-in">
            <div className="flex items-center justify-between border-b border-line pb-3 mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-brand-700" />
                <span className="font-bold text-ink-950 text-sm">Banka 3D Secure Doğrulama</span>
              </div>
              <button
                onClick={() => setOpen3DModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                Kapat
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              <strong>MegaGross Perakende A.Ş.</strong> sanal POS üzerinden <strong>₺{Number(amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</strong> tutarında
              bakiye yükleme işlemi başlatılmıştır. Cep telefonunuza gönderilen SMS şifresini giriniz.
            </p>

            <div className="rounded-xl border border-line bg-paper-alt p-3.5 text-xs space-y-1 mb-4">
              <div className="flex justify-between text-slate-500">
                <span>İşyeri Adı:</span>
                <span className="font-semibold text-ink-950">PayGuard B2B Gateway</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>İşlem Tutarı:</span>
                <span className="font-bold text-brand-700">₺{Number(amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <label className="block text-xs font-semibold text-slate-600 mb-1">SMS Onay Kodu</label>
            <input
              className="field font-mono text-center text-lg tracking-[0.3em] font-bold"
              value={smsCode}
              onChange={(e) => setSmsCode(e.target.value)}
            />

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setOpen3DModal(false)}
                className="btn-ghost flex-1 text-xs py-2.5"
              >
                İptal Et
              </button>
              <button
                type="button"
                onClick={confirm3DSecure}
                className="btn-primary flex-1 text-xs py-2.5"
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
