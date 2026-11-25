import { FormEvent, useEffect, useState } from 'react'
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Filter,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  Snowflake,
  UserCheck,
  Users,
  Wallet,
  Zap,
} from 'lucide-react'
import api, { apiErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'

type Wallet = { id: number; balance: string; reserved_balance: string; status: string }
type Dealer = { id: number; dealer_code: string; name: string; region: string | null; status: string; wallet?: Wallet }
type WL = { id: number; target_wallet_id: number; alias_name: string; is_active: boolean }

export default function DealersPage() {
  const { user } = useAuth()
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [selectedDealerId, setSelectedDealerId] = useState<number | null>(null)
  const [whitelist, setWhitelist] = useState<WL[]>([])
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'FROZEN'>('ALL')

  // Forms
  const [newDealer, setNewDealer] = useState({ dealer_code: '', name: '', region: '' })
  const [topup, setTopup] = useState({ wallet_id: '', amount: '' })
  const [wlForm, setWlForm] = useState({ target_wallet_id: '', alias_name: '' })

  // Collapsible accordion panels
  const [showNewDealer, setShowNewDealer] = useState(false)
  const [showTopup, setShowTopup] = useState(false)
  const [showAddWl, setShowAddWl] = useState(false)

  const canManage = !!user && ['SUPER_ADMIN', 'HQ_ADMIN'].includes(user.role)
  const canFreeze = !!user && ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN'].includes(user.role)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/dealers')
      if (!Array.isArray(res.data)) throw new Error('Bayi listesi beklenen biçimde alınamadı.')
      setDealers(res.data)
      if (res.data.length > 0 && !res.data.some((dealer: Dealer) => dealer.id === selectedDealerId)) {
        setSelectedDealerId(res.data[0].id)
      }
    } catch (e: unknown) {
      setError(apiErrorMessage(e, 'Bayi listesi alınamadı. API bağlantısını ve kullanıcı yetkisini kontrol edin.'))
    } finally {
      setLoading(false)
    }
  }

  const loadWhitelist = async (dealerId: number) => {
    try {
      const res = await api.get(`/dealers/${dealerId}/whitelist`)
      setWhitelist(res.data)
    } catch {
      setWhitelist([])
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (selectedDealerId) loadWhitelist(selectedDealerId)
  }, [selectedDealerId])

  const createDealer = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    try {
      await api.post('/dealers', newDealer)
      setNewDealer({ dealer_code: '', name: '', region: '' })
      setMsg('Yeni bayi ve ilişkili sanal cüzdan başarıyla açıldı.')
      setShowNewDealer(false)
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Bayi oluşturulamadı.')
    }
  }

  const toggleFreeze = async (dealer: Dealer) => {
    setError(null)
    setMsg(null)
    const next = dealer.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE'
    try {
      await api.patch(`/dealers/${dealer.id}/status`, { status: next })
      setMsg(`Bayi ${dealer.name} durumu ${next === 'FROZEN' ? 'Donduruldu' : 'Aktifleştirildi'}.`)
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Durum güncellenemedi.')
    }
  }

  const submitTopup = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    try {
      const key = crypto.randomUUID()
      await api.post(
        `/wallets/${topup.wallet_id}/topup`,
        { amount: Number(topup.amount) },
        { headers: { 'X-Idempotency-Key': key } }
      )
      setMsg(`Cüzdan #${topup.wallet_id} hesabına ₺${Number(topup.amount).toLocaleString('tr-TR')} bakiye yüklendi.`)
      setTopup({ wallet_id: '', amount: '' })
      setShowTopup(false)
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Bakiye yükleme başarısız.')
    }
  }

  const addWhitelist = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedDealerId) return
    setError(null)
    setMsg(null)
    try {
      await api.post(`/dealers/${selectedDealerId}/whitelist`, {
        target_wallet_id: Number(wlForm.target_wallet_id),
        alias_name: wlForm.alias_name,
      })
      setWlForm({ target_wallet_id: '', alias_name: '' })
      setMsg('Whitelist izin kaydı eklendi.')
      setShowAddWl(false)
      await loadWhitelist(selectedDealerId)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Whitelist eklenemedi.')
    }
  }

  const toggleWhitelist = async (wl: WL) => {
    if (!selectedDealerId) return
    setError(null)
    setMsg(null)
    try {
      await api.patch(`/dealers/${selectedDealerId}/whitelist/${wl.id}`, { is_active: !wl.is_active })
      await loadWhitelist(selectedDealerId)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Whitelist güncellenemedi.')
    }
  }

  const filteredDealers = dealers.filter((d) => {
    const matchSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.dealer_code.toLowerCase().includes(search.toLowerCase()) ||
      (d.region && d.region.toLowerCase().includes(search.toLowerCase()))
    const matchStatus = statusFilter === 'ALL' || d.status === statusFilter
    return matchSearch && matchStatus
  })

  const selectedDealer = dealers.find((d) => d.id === selectedDealerId) || null
  const totalBalance = dealers.reduce((acc, d) => acc + Number(d.wallet?.balance || 0), 0)
  const totalReserved = dealers.reduce((acc, d) => acc + Number(d.wallet?.reserved_balance || 0), 0)

  return (
    <div className="space-y-8">
      {/* ══════════ PAGE HEADER ══════════ */}
      <div className="page-header flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="kicker">Bayi ve Sermaye Yönetimi</p>
          <h1>Bayiler & Cüzdanlar</h1>
          <p className="subtitle">
            Çok kiracılı bayi listesi, sanal cüzdan bakiyeleri, bakiye dondurma ve Whitelist yetkilendirmesi.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:flex-nowrap">
          <button type="button" onClick={load} disabled={loading} className="btn-secondary whitespace-nowrap text-sm py-2.5 px-4" aria-label="Bayi listesini yenile">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Yenile
          </button>
          {canManage && (
            <button
              onClick={() => setShowTopup(!showTopup)}
              className="btn-secondary whitespace-nowrap text-sm py-2.5 px-4"
            >
              <CreditCard className="h-4 w-4" /> Hızlı Yükleme
            </button>
          )}
          {canManage && (
            <button
              onClick={() => setShowNewDealer(!showNewDealer)}
              className="btn-primary whitespace-nowrap text-sm py-2.5 px-4"
            >
              <Plus className="h-4 w-4" /> Yeni Bayi Aç
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 sm:flex-row sm:items-center sm:justify-between" role="alert">
          <div className="flex items-start gap-3"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" /><div><p className="text-xs font-bold text-rose-900">Bayi listesi yüklenemedi</p><p className="mt-1 text-xs leading-relaxed text-rose-800">{error}</p></div></div>
          <button type="button" onClick={load} disabled={loading} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Yeniden dene</button>
        </div>
      )}

      {msg && (
        <div className="alert-ok">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
          <div className="text-xs font-semibold leading-relaxed">{msg}</div>
        </div>
      )}

      {/* ══════════ COLLAPSIBLE ACCORDION FORMS ══════════ */}
      {canManage && showNewDealer && (
        <form onSubmit={createDealer} className="panel p-6 border-brand-300 bg-brand-50/20 space-y-4 animate-scale-in">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="text-sm font-bold text-ink-950 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-brand-700" />
              Yeni Bayi ve Cüzdan Kaydı
            </h2>
            <button type="button" onClick={() => setShowNewDealer(false)} className="text-xs text-slate-400 hover:text-slate-600">
              Kapat
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              className="field"
              placeholder="Bayi Kodu (örn. BAYI-051)"
              value={newDealer.dealer_code}
              onChange={(e) => setNewDealer({ ...newDealer, dealer_code: e.target.value.toUpperCase() })}
              required
            />
            <input
              className="field"
              placeholder="Bayi Ticari Unvanı"
              value={newDealer.name}
              onChange={(e) => setNewDealer({ ...newDealer, name: e.target.value })}
              required
            />
            <input
              className="field"
              placeholder="Bölge (örn. İstanbul / Kadıköy)"
              value={newDealer.region}
              onChange={(e) => setNewDealer({ ...newDealer, region: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNewDealer(false)} className="btn-ghost text-xs py-2">
              İptal
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Bayiyi Kaydet ve Cüzdan Aç
            </button>
          </div>
        </form>
      )}

      {canManage && showTopup && (
        <form onSubmit={submitTopup} className="panel p-6 border-copper-300 bg-copper-50/20 space-y-4 animate-scale-in">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="text-sm font-bold text-ink-950 flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-copper-600" />
              Hızlı Bakiye Yükleme (Topup)
            </h2>
            <button type="button" onClick={() => setShowTopup(false)} className="text-xs text-slate-400 hover:text-slate-600">
              Kapat
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              className="field"
              placeholder="Hedef Wallet ID (örn. 1)"
              value={topup.wallet_id}
              onChange={(e) => setTopup({ ...topup, wallet_id: e.target.value })}
              required
            />
            <input
              type="number"
              className="field font-bold tabular-nums"
              placeholder="Yüklenecek Tutar (TRY)"
              value={topup.amount}
              onChange={(e) => setTopup({ ...topup, amount: e.target.value })}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowTopup(false)} className="btn-ghost text-xs py-2">
              İptal
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Bakiye Yükle
            </button>
          </div>
        </form>
      )}

      {/* ══════════ STATS ROW ══════════ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel p-5">
          <div className="flex items-start justify-between"><span className="text-xs font-bold uppercase tracking-wider text-slate-500">Kayıtlı bayiler</span><Building2 className="h-4 w-4 text-brand-700" /></div>
          <div className="mt-3 font-display text-3xl font-bold text-ink-950">{dealers.length}</div>
          <span className="mt-1 block text-xs text-slate-500">Şirket çalışma alanında</span>
        </div>
        <div className="panel p-5">
          <div className="flex items-start justify-between"><span className="text-xs font-bold uppercase tracking-wider text-slate-500">Toplam ağ bakiyesi</span><Wallet className="h-4 w-4 text-brand-700" /></div>
          <div className="mt-3 font-display text-2xl font-bold text-ink-950 tabular-nums sm:text-[26px]">
            ₺{totalBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
          </div>
          <span className="mt-1 block text-xs text-emerald-700 font-medium">Kullanılabilir Bakiye</span>
        </div>
        <div className="panel p-5">
          <div className="flex items-start justify-between"><span className="text-xs font-bold uppercase tracking-wider text-slate-500">Bloke bakiye</span><Lock className="h-4 w-4 text-amber-700" /></div>
          <div className="mt-3 font-display text-2xl font-bold text-amber-700 tabular-nums sm:text-[26px]">
            ₺{totalReserved.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
          </div>
          <span className="mt-1 block text-xs text-slate-500">Onay Masasında</span>
        </div>
        <div className="panel p-5">
          <div className="flex items-start justify-between"><span className="text-xs font-bold uppercase tracking-wider text-slate-500">Dondurulan bayi</span><Snowflake className="h-4 w-4 text-rose-600" /></div>
          <div className="mt-3 font-display text-3xl font-bold text-rose-600">
            {dealers.filter((d) => d.status === 'FROZEN').length}
          </div>
          <span className="mt-1 block text-xs text-slate-500">Geçici Askıda</span>
        </div>
      </div>

      {/* ══════════ SEARCH & FILTERS BAR ══════════ */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            className="field pl-10 text-sm py-2.5"
            placeholder="Bayi kodu, unvan veya bölgeye göre ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {(['ALL', 'ACTIVE', 'FROZEN'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                statusFilter === filter
                  ? 'bg-ink-950 text-white'
                  : 'bg-white border border-line text-slate-600 hover:bg-slate-50'
              }`}
            >
              {filter === 'ALL' ? 'Tümü' : filter === 'ACTIVE' ? 'Aktifler' : 'Dondurulanlar'}
            </button>
          ))}
        </div>
      </div>

      {/* ══════════ MAIN DEALERS TABLE ══════════ */}
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div><h2 className="text-base font-bold text-ink-950">Bayi listesi</h2><p className="mt-0.5 text-xs text-slate-500">{filteredDealers.length} kayıt · Detay ve transfer izinleri için bayi seçin</p></div>
          <span className="hidden rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 sm:inline-flex">{statusFilter === 'ALL' ? 'Tüm durumlar' : statusFilter === 'ACTIVE' ? 'Aktif bayiler' : 'Dondurulanlar'}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="table-premium w-full">
            <thead>
              <tr>
                <th className="whitespace-nowrap">Bayi Kodu</th>
                <th>Bayi Unvanı</th>
                <th className="whitespace-nowrap">Bölge</th>
                <th className="whitespace-nowrap">Durum</th>
                <th className="whitespace-nowrap">Cüzdan No</th>
                <th className="whitespace-nowrap">Bakiye (TRY)</th>
                <th className="whitespace-nowrap">Bloke (TRY)</th>
                <th className="text-right whitespace-nowrap">Aksiyon</th>
              </tr>
            </thead>
            <tbody>
              {!loading && filteredDealers.map((d) => {
                const isSelected = selectedDealerId === d.id
                return (
                  <tr
                    key={d.id}
                    onClick={() => setSelectedDealerId(d.id)}
                    className={`cursor-pointer ${isSelected ? 'bg-brand-50/50 ring-1 ring-inset ring-brand-300' : ''}`}
                  >
                    <td className="whitespace-nowrap font-mono text-xs font-bold text-brand-700">{d.dealer_code}</td>
                    <td className="font-semibold text-ink-950">{d.name}</td>
                    <td className="whitespace-nowrap text-slate-600 text-sm">{d.region || '—'}</td>
                    <td className="whitespace-nowrap">
                      <span className={`badge ${d.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                        <span className={`dot ${d.status === 'ACTIVE' ? 'dot-active' : 'dot-frozen'}`} />
                        {d.status === 'ACTIVE' ? 'Aktif' : 'Donduruldu'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap font-mono text-xs text-slate-500">#{d.wallet?.id ?? '—'}</td>
                    <td className="whitespace-nowrap tabular-nums font-bold text-ink-950">
                      ₺{Number(d.wallet?.balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="whitespace-nowrap tabular-nums font-medium text-amber-700">
                      ₺{Number(d.wallet?.reserved_balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                      {canFreeze && (
                        <button
                          onClick={() => toggleFreeze(d)}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
                            d.status === 'ACTIVE'
                              ? 'text-rose-700 hover:bg-rose-50'
                              : 'text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {d.status === 'ACTIVE' ? 'Dondur' : 'Aktifleştir'}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}

              {loading && (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-slate-400">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent mx-auto mb-2" />
                    <span className="text-xs">Bayiler yükleniyor...</span>
                  </td>
                </tr>
              )}
              {!loading && !error && filteredDealers.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><Search className="h-4 w-4" /></div>
                    <p className="mt-3 text-xs font-semibold text-slate-700">{dealers.length === 0 ? 'Henüz bayi kaydı yok' : 'Aramanızla eşleşen bayi bulunamadı'}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{dealers.length === 0 ? 'Örnek kayıtları eklemek için backend seed işlemini çalıştırın.' : 'Arama kelimesini veya durum filtresini değiştirin.'}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ══════════ SELECTED DEALER DETAIL & WHITELIST PANEL ══════════ */}
      {selectedDealer && (
        <div className="panel p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-copper-600">
                Seçili Bayi Detayı
              </span>
              <h3 className="text-xl font-bold text-ink-950 mt-0.5">
                {selectedDealer.name} ({selectedDealer.dealer_code})
              </h3>
              <p className="text-xs text-slate-500">
                Cüzdan #{selectedDealer.wallet?.id} · Bölge: {selectedDealer.region || 'Belirtilmedi'} · Bakiye: ₺
                {Number(selectedDealer.wallet?.balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </p>
            </div>

            {canManage && (
              <button
                onClick={() => setShowAddWl(!showAddWl)}
                className="btn-primary text-xs py-2 self-start sm:self-auto"
              >
                <Plus className="h-3.5 w-3.5" /> Whitelist'e Hesap Ekle
              </button>
            )}
          </div>

          {/* Add Whitelist Form Accordion */}
          {canManage && showAddWl && (
            <form onSubmit={addWhitelist} className="rounded-xl border border-line bg-paper-alt p-4 space-y-3 animate-scale-in">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Yeni İzinli Alıcı Hesabı Tanımla
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  className="field"
                  placeholder="Hedef Wallet ID (örn. 3)"
                  value={wlForm.target_wallet_id}
                  onChange={(e) => setWlForm({ ...wlForm, target_wallet_id: e.target.value })}
                  required
                />
                <input
                  className="field"
                  placeholder="Hesap Tanımı / Alias (örn. Kadıköy Dağıtım Merkezi)"
                  value={wlForm.alias_name}
                  onChange={(e) => setWlForm({ ...wlForm, alias_name: e.target.value })}
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddWl(false)} className="btn-ghost text-xs py-1.5">
                  İptal
                </button>
                <button type="submit" className="btn-primary text-xs py-1.5">
                  Kaydet
                </button>
              </div>
            </form>
          )}

          {/* Whitelist Table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-brand-700" />
                İzinli Transfer Hesapları (Whitelist)
              </h4>
              <span className="text-xs text-slate-400">
                Bayi sadece bu onaylı hesaplara transfer gerçekleştirebilir
              </span>
            </div>

            <div className="rounded-xl border border-line overflow-hidden">
              <table className="table-premium w-full">
                <thead>
                  <tr>
                    <th>Kayıt ID</th>
                    <th>Hedef Cüzdan</th>
                    <th>Hesap Tanımı (Alias)</th>
                    <th>İzin Durumu</th>
                    <th className="text-right">Aksiyon</th>
                  </tr>
                </thead>
                <tbody>
                  {whitelist.map((wl) => (
                    <tr key={wl.id}>
                      <td className="font-mono text-xs text-slate-500">#{wl.id}</td>
                      <td className="font-mono font-bold text-ink-950">Wallet #{wl.target_wallet_id}</td>
                      <td className="font-medium text-ink-950">{wl.alias_name}</td>
                      <td>
                        <span className={`badge ${wl.is_active ? 'badge-success' : 'badge-neutral'}`}>
                          {wl.is_active ? 'İzinli / Aktif' : 'Pasife Alındı'}
                        </span>
                      </td>
                      <td className="text-right">
                        {canManage && (
                          <button
                            onClick={() => toggleWhitelist(wl)}
                            className="text-xs font-semibold text-brand-700 hover:underline"
                          >
                            {wl.is_active ? 'Pasifleştir' : 'Etkinleştir'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {whitelist.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-400 text-xs">
                        Bu bayiye tanımlı whitelist kaydı bulunmuyor. Yeni kayıt ekleyebilirsiniz.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
