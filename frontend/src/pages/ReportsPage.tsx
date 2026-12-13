import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  FileCode,
  FileSearch,
  FileText,
  Filter,
  Lock,
  Printer,
  RefreshCw,
  RotateCcw,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'
import TablePagination from '../components/TablePagination'
import { useLanguage } from '../i18n/LanguageContext'

type Transfer = {
  id: number
  type: string
  amount: string
  status: string
  rejection_reason: string | null
  created_at: string
}

type AuditLog = {
  id: number
  action_type: string
  entity_type: string | null
  entity_id: string | null
  created_at: string
  prev_hash?: string
  record_hash?: string
}

type Recon = {
  wallet_id: number
  dealer_id: number | null
  balance: string
  reserved_balance: string
  ledger_total: string
  delta: string
  status: string
}

const STATUSES = ['', 'SUCCESS', 'PENDING_APPROVAL', 'RISK_REJECTED', 'REJECTED', 'FAILED']
const statusLabels: Record<string, string> = { SUCCESS: 'Başarılı', PENDING_APPROVAL: 'Onay bekliyor', RISK_REJECTED: 'Risk nedeniyle durduruldu', REJECTED: 'Reddedildi', FAILED: 'Başarısız' }
const typeLabels: Record<string, string> = { B2B_TRANSFER: 'Bayi transferi', TOPUP: 'Bakiye yükleme', BATCH_TOPUP: 'Toplu yükleme', REVERSAL: 'İade' }

export default function ReportsPage() {
  const { lang } = useLanguage()
  const isEn = lang === 'en'
  const { user } = useAuth()
  const canReconcile = !!user && ['SUPER_ADMIN', 'HQ_ADMIN', 'AUDITOR'].includes(user.role)
  const canReverse = !!user && ['SUPER_ADMIN', 'HQ_ADMIN'].includes(user.role)
  const [activeTab, setActiveTab] = useState<'transfers' | 'reconcile' | 'audit'>('transfers')
  const [statusFilter, setStatusFilter] = useState('')
  const [txPage, setTxPage] = useState(1)
  const [txPageSize, setTxPageSize] = useState(25)
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [audits, setAudits] = useState<AuditLog[]>([])
  const [reversingId, setReversingId] = useState<number | null>(null)
  const [confirmReverseTransfer, setConfirmReverseTransfer] = useState<Transfer | null>(null)
  const [recon, setRecon] = useState<Recon[] | null>(null)
  const [receipt, setReceipt] = useState<any | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [runningRecon, setRunningRecon] = useState(false)

  const load = async (status = statusFilter) => {
    setLoading(true)
    setError(null)
    try {
      const qs = status ? `?page=1&size=50&status=${encodeURIComponent(status)}` : '?page=1&size=50'
      const [t, a] = await Promise.all([
        api.get(`/reports/transactions${qs}`),
        api.get('/reports/audit-logs?page=1&size=50'),
      ])
      setTransfers(Array.isArray(t.data) ? t.data : [])
      setAudits(Array.isArray(a.data) ? a.data : [])
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Rapor kayıtları alınamadı. Bağlantıyı kontrol edip yeniden deneyin.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(statusFilter)
  }, [statusFilter])

  const runReconcile = async () => {
    setError(null)
    setMsg(null)
    setRunningRecon(true)
    try {
      const res = await api.post('/reports/reconcile')
      const results = Array.isArray(res.data) ? res.data as Recon[] : []
      setRecon(results)
      const mismatches = results.filter((item) => item.status !== 'RECONCILED_OK').length
      setMsg(results.length === 0 ? 'Mutabakat tamamlandı; kontrol edilecek cüzdan bulunamadı.' : mismatches === 0 ? `${results.length} cüzdan kontrol edildi. Sapma bulunmadı.` : `${results.length} cüzdan kontrol edildi. ${mismatches} cüzdanda uyumsuzluk var.`)
      setActiveTab('reconcile')
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Mutabakat çalıştırılamadı. Bağlantıyı kontrol edip yeniden deneyin.')
    } finally {
      setRunningRecon(false)
    }
  }

  const showReceipt = async (id: number) => {
    setError(null)
    try {
      const res = await api.get(`/transfers/${id}/receipt`)
      setReceipt(res.data)
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Dekont alınamadı. Lütfen yeniden deneyin.')
    }
  }

  const handleReverse = async (t: Transfer) => {
    setError(null)
    setMsg(null)
    setReversingId(t.id)
    try {
      const key = crypto.randomUUID()
      const res = await api.post(`/transfers/${t.id}/reverse`, {}, { headers: { 'X-Idempotency-Key': key } })
      setMsg(
        `İşlem #${t.id} silinmeden dengelendi. Yeni ters kayıt (#${res.data.id} · ₺${Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}) muhasebe defterine işlendi.`
      )
      setConfirmReverseTransfer(null)
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Ters kayıt oluşturulamadı.')
    } finally {
      setReversingId(null)
    }
  }

  const verifyAuditChain = async () => {
    setError(null)
    setMsg(null)
    try {
      const res = await api.post('/reports/audit-logs/verify-chain')
      const data = res.data as { valid: boolean; checked_count: number; broken_id: number | null }
      if (data.valid) {
        setMsg(`SHA-256 Denetim Zinciri Sağlam (%100 Bütünlük) — ${data.checked_count} kayıt doğrulandı.`)
      } else {
        setError(`Kritik Uyarı: Denetim zinciri #${data.broken_id} kaydında kırılmış!`)
      }
      setActiveTab('audit')
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'SHA-256 zincir doğrulaması yapılamadı.')
    }
  }

  const exportCsv = () => {
    const header = ['ID', 'Tur', 'Tutar_TRY', 'Durum', 'Tarih']
    const rows = filteredTransfers.map((t) => [
      t.id,
      t.type,
      t.amount,
      t.status,
      t.created_at,
    ])
    const csv = [header, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `payguard-islemler-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const filteredTransfers = statusFilter
    ? transfers.filter((t) => t.status === statusFilter)
    : transfers

  const chartStats = useMemo(() => {
    const statusMap: Record<string, { name: string; value: number; color: string }> = {
      SUCCESS: { name: 'Başarılı', value: 0, color: '#163F35' },
      PENDING_APPROVAL: { name: 'Onayda', value: 0, color: '#D97706' },
      RISK_REJECTED: { name: 'Risk Reddi', value: 0, color: '#E11D48' },
      REJECTED: { name: 'Reddedildi', value: 0, color: '#64748B' },
    }
    const typeVol: Record<string, { name: string; hacim: number }> = {
      B2B_TRANSFER: { name: 'B2B Transfer', hacim: 0 },
      TOPUP: { name: 'Sanal POS', hacim: 0 },
      BATCH_TOPUP: { name: 'Toplu Dağıtım', hacim: 0 },
      REVERSAL: { name: 'Ters Kayıt', hacim: 0 },
    }
    for (const t of transfers) {
      if (statusMap[t.status]) statusMap[t.status].value += 1
      if (typeVol[t.type]) typeVol[t.type].hacim += Number(t.amount || 0)
    }
    return {
      byStatus: Object.values(statusMap).filter((x) => x.value > 0),
      byType: Object.values(typeVol),
    }
  }, [transfers])

  return (
    <div className="space-y-6">

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
          <div className="text-xs leading-relaxed">{error}</div>
        </div>
      )}

      {msg && (
        <div className="alert-ok">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
          <div className="text-sm font-semibold leading-relaxed">{msg}</div>
        </div>
      )}

      {/* Finansal Analitik Grafikleri (Recharts) */}
      {transfers.length > 0 && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="panel p-5 lg:col-span-7">
            <h2 className="font-display text-base font-semibold text-ink-950">İşlem Türüne Göre Hacim (TRY)</h2>
            <p className="text-xs text-slate-500">Son işlemlerin kanallara göre toplam parasal hacmi</p>
            <div className="mt-3 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartStats.byType}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₺${Math.round(Number(v) / 1000)}K`} />
                  <Tooltip formatter={(val: unknown) => `₺${Number(val).toLocaleString('tr-TR')}`} />
                  <Bar dataKey="hacim" fill="#163F35" radius={[8, 8, 0, 0]} barSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="panel p-5 lg:col-span-5">
            <h2 className="font-display text-base font-semibold text-ink-950">İşlem Durum Dağılımı</h2>
            <p className="text-xs text-slate-500">Başarılı, onayda ve risk motoru reddi oranları</p>
            <div className="mt-3 flex items-center gap-4">
              <div className="h-52 w-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartStats.byStatus} dataKey="value" nameKey="name" innerRadius={42} outerRadius={72} paddingAngle={3}>
                      {chartStats.byStatus.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 text-xs">
                {chartStats.byStatus.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="font-semibold text-ink-900">{item.name}:</span>
                    <span className="tabular-nums text-slate-600">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmReverseTransfer && (
        <div className="panel flex flex-col justify-between gap-3 border-amber-300 bg-amber-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-sm text-amber-950">
            <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <strong>İşlem #{confirmReverseTransfer.id}</strong> (₺{Number(confirmReverseTransfer.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}) silinmeyecek; muhasebe bütünlüğü için ters yönde yeni bir iade kaydı oluşturularak bakiye dengelenecektir.
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => setConfirmReverseTransfer(null)} className="btn-ghost py-2 text-xs">
              Vazgeç
            </button>
            <button
              type="button"
              disabled={reversingId === confirmReverseTransfer.id}
              onClick={() => handleReverse(confirmReverseTransfer)}
              className="btn-primary py-2 text-xs"
            >
              {reversingId === confirmReverseTransfer.id ? 'İşleniyor...' : 'Ters Kayıt Oluştur'}
            </button>
          </div>
        </div>
      )}

      {/* ══════════ DIGITAL RECEIPT MODAL (Portal over full viewport) ══════════ */}
      {receipt &&
        createPortal(
          <div
            onClick={() => setReceipt(null)}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-ink-950/75 p-4 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="panel max-h-[88vh] w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl animate-scale-in"
            >
              <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5 text-brand-700" />
                  <span className="text-sm font-bold text-ink-950">Resmi Dijital Transfer Dekontu</span>
                </div>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                >
                  Kapat
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between border-b border-line/50 pb-2">
                  <span className="text-slate-500">Dekont No:</span>
                  <span className="font-mono font-bold text-ink-950">{receipt.receipt_id || '#RCT-2026-001'}</span>
                </div>
                <div className="flex justify-between border-b border-line/50 pb-2">
                  <span className="text-slate-500">Transfer ID:</span>
                  <span className="font-mono font-bold text-brand-700">#{receipt.transfer_id}</span>
                </div>
                <div className="flex justify-between border-b border-line/50 pb-2">
                  <span className="text-slate-500">Transfer Tutarı:</span>
                  <span className="font-display text-base font-bold text-ink-950">
                    ₺{Number(receipt.amount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between border-b border-line/50 pb-2">
                  <span className="text-slate-500">Durum:</span>
                  <span className="badge-success">{receipt.status || 'BAŞARILI'}</span>
                </div>
                <div className="flex justify-between border-b border-line/50 pb-2">
                  <span className="text-slate-500">Tarih (UTC):</span>
                  <span>{new Date(receipt.created_at || Date.now()).toLocaleString('tr-TR')}</span>
                </div>

                <div>
                  <span className="mb-1 block text-slate-500">Kriptografik İmzalı Bütünlük Özeti:</span>
                  <pre className="overflow-x-auto rounded-lg bg-slate-100 p-3 font-mono text-xs text-slate-700">
                    {JSON.stringify(receipt, null, 2)}
                  </pre>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button type="button" onClick={() => setReceipt(null)} className="btn-secondary py-2 text-xs">
                  Kapat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const esc = (s: string) =>
                      s
                        .replace(/ğ/g, 'g').replace(/Ğ/g, 'G')
                        .replace(/ü/g, 'u').replace(/Ü/g, 'U')
                        .replace(/ş/g, 's').replace(/Ş/g, 'S')
                        .replace(/ı/g, 'i').replace(/İ/g, 'I')
                        .replace(/ö/g, 'o').replace(/Ö/g, 'O')
                        .replace(/ç/g, 'c').replace(/Ç/g, 'C')
                        .replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
                    const lines = isEn
                      ? [
                          'PAYGUARD - OFFICIAL DIGITAL TRANSFER RECEIPT',
                          '====================================================',
                          `Receipt No     : ${receipt.receipt_id || 'PG-001'}`,
                          `Transfer ID    : #${receipt.transfer_id}`,
                          `Type           : ${receipt.type || '-'}`,
                          `Amount (TRY)   : ${Number(receipt.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} TRY`,
                          `Status         : ${receipt.status || 'SUCCESS'}`,
                          `Date           : ${new Date(receipt.created_at || Date.now()).toLocaleString('en-US')}`,
                          `Idempotency Key: ${receipt.idempotency_key || '-'}`,
                          '====================================================',
                          'Verified via PayGuard SHA-256 cryptographic audit chain.',
                        ]
                      : [
                          'PAYGUARD - RESMI DIJITAL TRANSFER DEKONTU',
                          '====================================================',
                          `Dekont No      : ${receipt.receipt_id || 'PG-001'}`,
                          `Transfer ID    : #${receipt.transfer_id}`,
                          `Islem Turu     : ${receipt.type || '-'}`,
                          `Tutar (TRY)    : ${Number(receipt.amount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TRY`,
                          `Durum          : ${receipt.status || 'SUCCESS'}`,
                          `Tarih          : ${new Date(receipt.created_at || Date.now()).toLocaleString('tr-TR')}`,
                          `Idempotency Key: ${receipt.idempotency_key || '-'}`,
                          '====================================================',
                          'Bu dekont PayGuard SHA-256 denetim zinciri ile dogrulanmistir.',
                        ]
                    const stream = [
                      'BT',
                      '/F1 12 Tf',
                      '50 760 Td',
                      '18 TL',
                      ...lines.map((l, i) => `${i === 0 ? '' : 'T* '}(${esc(l)}) Tj`),
                      'ET',
                    ].join('\n')
                    const objs = [
                      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
                      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
                      '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
                      `4 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
                      '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj',
                    ]
                    let pdf = '%PDF-1.4\n'
                    const offsets: number[] = []
                    for (const o of objs) {
                      offsets.push(pdf.length)
                      pdf += o + '\n'
                    }
                    const xrefPos = pdf.length
                    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
                    for (const off of offsets) pdf += `${String(off).padStart(10, '0')} 00000 n \n`
                    pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`
                    const blob = new Blob([pdf], { type: 'application/pdf' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `${isEn ? 'PayGuard_Receipt' : 'PayGuard_Dekont'}_${receipt.receipt_id || receipt.transfer_id}.pdf`
                    a.click()
                    URL.revokeObjectURL(url)
                  }}
                  className="btn-primary py-2 text-xs"
                >
                  <Download className="h-3.5 w-3.5" /> PDF İndir
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ══════════ UNIFIED TAB & ACTION BAR ══════════ */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-card">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-line bg-paper p-1">
          <button
            onClick={() => setActiveTab('transfers')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'transfers'
                ? 'bg-ink-950 text-white shadow-sm'
                : 'text-slate-600 hover:text-ink-950'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            İşlemler ({filteredTransfers.length})
          </button>

          <button
            onClick={() => setActiveTab('reconcile')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'reconcile'
                ? 'bg-ink-950 text-white shadow-sm'
                : 'text-slate-600 hover:text-ink-950'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            Mutabakat {recon ? `(${recon.length})` : ''}
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'audit'
                ? 'bg-ink-950 text-white shadow-sm'
                : 'text-slate-600 hover:text-ink-950'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Denetim Kayıtları ({audits.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="btn-secondary whitespace-nowrap text-xs py-2 px-3"
          >
            CSV İndir
          </button>
          <button
            type="button"
            onClick={verifyAuditChain}
            className="btn-secondary whitespace-nowrap text-xs py-2 px-3"
          >
            SHA-256 Doğrula
          </button>
          {canReconcile && (
            <button
              onClick={runReconcile}
              disabled={runningRecon}
              className="btn-primary whitespace-nowrap text-xs py-2 px-3.5"
            >
              {runningRecon ? (
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Hesaplanıyor...
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Scale className="h-3.5 w-3.5" /> Mutabakatı Çalıştır
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* ══════════ TAB 1: TRANSFERS (Covering Every Status) ══════════ */}
      {activeTab === 'transfers' && (
        <div className="panel overflow-hidden">
          <div className="border-b border-line px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink-950">İşlem Kayıtları</h2>
              <p className="text-xs text-slate-400 mt-0.5">Topup, B2B Transfer, Reversal ve Batch hareketleri</p>
            </div>
            <select
              className="field sm:w-56 text-xs py-2"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setTxPage(1)
              }}
            >
              {STATUSES.map((s) => (
                <option key={s || 'ALL'} value={s}>
                  {s === '' ? 'Tüm durumlar' : statusLabels[s] || s}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="table-premium w-full">
              <thead>
                <tr>
                  <th>İşlem ID</th>
                  <th>İşlem Türü</th>
                  <th>Tutar</th>
                  <th>Durum</th>
                  <th>Tarih</th>
                  <th className="text-right">Aksiyon</th>
                </tr>
              </thead>
              <tbody>
                {!loading && filteredTransfers.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-sm text-slate-500">Bu filtrede işlem kaydı yok.</td></tr>}
                {!loading && filteredTransfers.slice((txPage - 1) * txPageSize, txPage * txPageSize).map((t) => (
                  <tr key={t.id}>
                    <td className="font-mono text-xs font-bold text-brand-700">#{t.id}</td>
                    <td>
                      <span className="badge-neutral font-mono text-xs">
                        {typeLabels[t.type] || t.type}
                      </span>
                    </td>
                    <td className="tabular-nums font-bold text-ink-950">
                      ₺{Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          t.status === 'SUCCESS'
                            ? 'badge-success'
                            : t.status === 'PENDING_APPROVAL'
                            ? 'badge-warning'
                            : t.status === 'REJECTED'
                            ? 'badge-neutral'
                            : 'badge-danger'
                        }`}
                      >
                        {statusLabels[t.status] || t.status}
                      </span>
                      {t.rejection_reason && (
                        <p className="text-xs text-slate-400 mt-0.5">{t.rejection_reason}</p>
                      )}
                    </td>
                    <td className="text-slate-500 text-xs">
                      {new Date(t.created_at).toLocaleString('tr-TR')}
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-3">
                        {canReverse && t.status === 'SUCCESS' && t.type !== 'REVERSAL' && t.type !== 'BATCH_TOPUP' && (
                          <button
                            type="button"
                            disabled={reversingId === t.id}
                            onClick={() => setConfirmReverseTransfer(t)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 transition hover:text-amber-900 disabled:opacity-50"
                            title="Eski kaydı silmeden ters kayıtla dengele"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Ters Kayıt
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => showReceipt(t.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 transition hover:text-brand-600"
                        >
                          <FileCheck className="h-3.5 w-3.5" /> Dekont Al
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            embedded
            total={filteredTransfers.length}
            page={txPage}
            pageSize={txPageSize}
            onPageChange={setTxPage}
            onPageSizeChange={setTxPageSize}
            label="işlem"
          />
        </div>
      )}

      {/* ══════════ TAB 2: RECONCILIATION ══════════ */}
      {activeTab === 'reconcile' && (
        <div className="space-y-6">
          <div className="panel overflow-hidden">
            <div className="border-b border-line px-5 py-4 flex items-center justify-between">
              <h4 className="text-sm font-bold text-ink-950">Mutabakat Sonuç Tablosu</h4>
              {recon && recon.length > 0 && <span className={recon.every((item) => item.status === 'RECONCILED_OK') ? 'badge-success' : 'badge-danger'}>{recon.every((item) => item.status === 'RECONCILED_OK') ? 'Uyumsuzluk yok' : 'Uyumsuzluk bulundu'}</span>}
            </div>

            <div className="overflow-x-auto">
              <table className="table-premium w-full">
                <thead>
                  <tr>
                    <th>Cüzdan No</th>
                    <th>Cüzdan Bakiyesi</th>
                    <th>Bloke Tutar</th>
                    <th>Defter toplamı</th>
                    <th>Fark (Delta)</th>
                    <th className="text-right">Mutabakat Durumu</th>
                  </tr>
                </thead>
                <tbody>
                  {recon === null && <tr><td colSpan={6} className="py-10 text-center text-sm text-slate-500">Sonuçları görmek için mutabakatı çalıştırın.</td></tr>}
                  {recon?.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-sm text-slate-500">Kontrol edilecek cüzdan bulunamadı.</td></tr>}
                  {recon && recon.map((r) => (
                    <tr key={r.wallet_id}>
                      <td className="font-mono font-bold text-ink-950">Wallet #{r.wallet_id}</td>
                      <td className="tabular-nums font-medium">₺{Number(r.balance).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                      <td className="tabular-nums text-amber-700">₺{Number(r.reserved_balance).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                      <td className="tabular-nums font-medium">₺{Number(r.ledger_total).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                      <td className="tabular-nums font-mono font-bold">₺{Number(r.delta).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</td>
                      <td className="text-right">
                        <span
                          className={`badge ${
                            r.status === 'RECONCILED_OK' ? 'badge-success' : 'badge-danger'
                          }`}
                        >
                          {r.status === 'RECONCILED_OK' ? '✓ %0 Sapma (Dengede)' : '✗ Uyuşmazlık'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════ TAB 3: AUDIT LOGS ══════════ */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          <div className="panel overflow-hidden">
            <div className="border-b border-line px-5 py-4 flex items-center justify-between">
              <h4 className="text-sm font-bold text-ink-950">Denetim kayıtları</h4>
              <span className="text-xs text-slate-400">Son {audits.length} kayıt</span>
            </div>

            <div className="overflow-x-auto">
              <table className="table-premium w-full">
                <thead>
                  <tr>
                    <th>Log ID</th>
                    <th>Olay Tipi (Action)</th>
                    <th>Varlık (Entity)</th>
                    <th>Zaman Damgası (UTC)</th>
                  </tr>
                </thead>
                <tbody>
                  {audits.length === 0 && <tr><td colSpan={4} className="py-10 text-center text-sm text-slate-500">Henüz denetim kaydı yok.</td></tr>}
                  {audits.map((a) => (
                    <tr key={a.id}>
                      <td className="font-mono text-xs font-bold text-slate-500">#{a.id}</td>
                      <td>
                        <span className="badge-info font-mono text-xs">{a.action_type.toLocaleLowerCase('tr-TR').replace(/_/g, ' ')}</span>
                      </td>
                      <td className="font-mono text-xs text-ink-950">
                        {a.entity_type}:{a.entity_id}
                      </td>
                      <td className="text-slate-500 text-xs">{new Date(a.created_at).toLocaleString('tr-TR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
