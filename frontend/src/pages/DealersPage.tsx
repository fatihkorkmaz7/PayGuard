import { FormEvent, useEffect, useState } from 'react'
import api from '../api/client'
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
  const [newDealer, setNewDealer] = useState({ dealer_code: '', name: '', region: '' })
  const [topup, setTopup] = useState({ wallet_id: '', amount: '' })
  const [wlForm, setWlForm] = useState({ target_wallet_id: '', alias_name: '' })

  const canManage = !!user && ['SUPER_ADMIN', 'HQ_ADMIN'].includes(user.role)
  const canFreeze = !!user && ['SUPER_ADMIN', 'HQ_ADMIN', 'RISK_ADMIN'].includes(user.role)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/dealers')
      setDealers(res.data)
      if (!selectedDealerId && res.data.length > 0) setSelectedDealerId(res.data[0].id)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Bayiler yüklenemedi')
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

  useEffect(() => { load() }, [])
  useEffect(() => { if (selectedDealerId) loadWhitelist(selectedDealerId) }, [selectedDealerId])

  const createDealer = async (e: FormEvent) => {
    e.preventDefault(); setError(null); setMsg(null)
    try {
      await api.post('/dealers', newDealer)
      setNewDealer({ dealer_code: '', name: '', region: '' })
      setMsg('Bayi oluşturuldu.')
      await load()
    } catch (e: any) { setError(e?.response?.data?.detail || 'Bayi oluşturulamadı') }
  }

  const toggleFreeze = async (dealer: Dealer) => {
    setError(null); setMsg(null)
    const next = dealer.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE'
    try {
      await api.patch(`/dealers/${dealer.id}/status`, { status: next })
      await load()
    } catch (e: any) { setError(e?.response?.data?.detail || 'Durum güncellenemedi') }
  }

  const submitTopup = async (e: FormEvent) => {
    e.preventDefault(); setError(null); setMsg(null)
    try {
      const key = crypto.randomUUID()
      await api.post(`/wallets/${topup.wallet_id}/topup`, { amount: Number(topup.amount) }, { headers: { 'X-Idempotency-Key': key } })
      setMsg('Bakiye yüklendi.')
      setTopup({ wallet_id: '', amount: '' })
      await load()
    } catch (e: any) { setError(e?.response?.data?.detail || 'Bakiye yüklenemedi') }
  }

  const addWhitelist = async (e: FormEvent) => {
    e.preventDefault(); setError(null); setMsg(null)
    if (!selectedDealerId) return
    try {
      await api.post(`/dealers/${selectedDealerId}/whitelist`, { target_wallet_id: Number(wlForm.target_wallet_id), alias_name: wlForm.alias_name })
      setWlForm({ target_wallet_id: '', alias_name: '' })
      setMsg('Whitelist kaydı eklendi.')
      await loadWhitelist(selectedDealerId)
    } catch (e: any) { setError(e?.response?.data?.detail || 'Whitelist eklenemedi') }
  }

  const toggleWhitelist = async (wl: WL) => {
    if (!selectedDealerId) return
    setError(null); setMsg(null)
    try {
      await api.patch(`/dealers/${selectedDealerId}/whitelist/${wl.id}`, { is_active: !wl.is_active })
      await loadWhitelist(selectedDealerId)
    } catch (e: any) { setError(e?.response?.data?.detail || 'Whitelist güncellenemedi') }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Bayiler & Cüzdanlar</h1>
        <p className="text-slate-500">Bayi yönetimi, cüzdan durumu, topup ve whitelist.</p>
      </div>
      {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
      {msg && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{msg}</div>}

      {canManage && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <form onSubmit={createDealer} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-medium">Yeni Bayi Oluştur</h2>
            <input className="w-full border rounded-lg px-3 py-2" placeholder="Bayi Kodu (örn. BAYI-051)" value={newDealer.dealer_code} onChange={(e) => setNewDealer({ ...newDealer, dealer_code: e.target.value })} />
            <input className="w-full border rounded-lg px-3 py-2" placeholder="Bayi Adı" value={newDealer.name} onChange={(e) => setNewDealer({ ...newDealer, name: e.target.value })} />
            <input className="w-full border rounded-lg px-3 py-2" placeholder="Bölge" value={newDealer.region} onChange={(e) => setNewDealer({ ...newDealer, region: e.target.value })} />
            <button className="bg-brand-600 text-white rounded-lg px-4 py-2">Oluştur</button>
          </form>
          <form onSubmit={submitTopup} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-medium">Bakiye Yükle (Topup)</h2>
            <input className="w-full border rounded-lg px-3 py-2" placeholder="Wallet ID" value={topup.wallet_id} onChange={(e) => setTopup({ ...topup, wallet_id: e.target.value })} />
            <input className="w-full border rounded-lg px-3 py-2" placeholder="Tutar" value={topup.amount} onChange={(e) => setTopup({ ...topup, amount: e.target.value })} />
            <button className="bg-brand-600 text-white rounded-lg px-4 py-2">Yükle</button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-medium">Bayi Listesi</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr>
              <th className="text-left px-4 py-3">Kod</th><th className="text-left px-4 py-3">Ad</th><th className="text-left px-4 py-3">Durum</th><th className="text-left px-4 py-3">Cüzdan</th><th className="text-left px-4 py-3">Bakiye</th><th className="text-left px-4 py-3">Bloke</th><th className="text-left px-4 py-3">Aksiyon</th>
            </tr></thead>
            <tbody>
              {!loading && dealers.map((d) => (
                <tr key={d.id} className={`border-t border-slate-100 ${selectedDealerId === d.id ? 'bg-slate-50' : ''}`} onClick={() => setSelectedDealerId(d.id)}>
                  <td className="px-4 py-3">{d.dealer_code}</td>
                  <td className="px-4 py-3">{d.name}</td>
                  <td className="px-4 py-3">{d.status}</td>
                  <td className="px-4 py-3">{d.wallet?.id ?? '-'}</td>
                  <td className="px-4 py-3">₺{Number(d.wallet?.balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3">₺{Number(d.wallet?.reserved_balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3">
                    {canFreeze && <button onClick={(e) => { e.stopPropagation(); toggleFreeze(d) }} className="text-brand-700 hover:underline">{d.status === 'ACTIVE' ? 'Dondur' : 'Aktifleştir'}</button>}
                  </td>
                </tr>
              ))}
              {loading && <tr><td className="px-4 py-6 text-slate-500" colSpan={7}>Yükleniyor...</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-medium">Whitelist Yönetimi {selectedDealerId ? `(Bayi #${selectedDealerId})` : ''}</div>
        <div className="p-5 space-y-4">
          {canManage && selectedDealerId && (
            <form onSubmit={addWhitelist} className="flex flex-col md:flex-row gap-3">
              <input className="border rounded-lg px-3 py-2 md:w-48" placeholder="Hedef Wallet ID" value={wlForm.target_wallet_id} onChange={(e) => setWlForm({ ...wlForm, target_wallet_id: e.target.value })} />
              <input className="border rounded-lg px-3 py-2 flex-1" placeholder="Alias (örn. Merkez Cüzdan)" value={wlForm.alias_name} onChange={(e) => setWlForm({ ...wlForm, alias_name: e.target.value })} />
              <button className="bg-brand-600 text-white rounded-lg px-4 py-2">Ekle</button>
            </form>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr><th className="text-left px-3 py-2">ID</th><th className="text-left px-3 py-2">Hedef Wallet</th><th className="text-left px-3 py-2">Alias</th><th className="text-left px-3 py-2">Aktif</th><th className="text-left px-3 py-2">Aksiyon</th></tr></thead>
              <tbody>
                {whitelist.map((wl) => (
                  <tr key={wl.id} className="border-t border-slate-100">
                    <td className="px-3 py-2">{wl.id}</td>
                    <td className="px-3 py-2">#{wl.target_wallet_id}</td>
                    <td className="px-3 py-2">{wl.alias_name}</td>
                    <td className="px-3 py-2">{wl.is_active ? 'Evet' : 'Hayır'}</td>
                    <td className="px-3 py-2">{canManage && <button onClick={() => toggleWhitelist(wl)} className="text-brand-700 hover:underline">{wl.is_active ? 'Pasife Al' : 'Aktifleştir'}</button>}</td>
                  </tr>
                ))}
                {whitelist.length === 0 && <tr><td className="px-3 py-4 text-slate-500" colSpan={5}>Whitelist kaydı yok.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
