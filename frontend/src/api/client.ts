import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('payguard_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function apiErrorMessage(err: unknown, fallback: string) {
  const error = err as { response?: { data?: { detail?: unknown } } }
  const detail = error.response?.data?.detail
  if (typeof detail === 'string' && detail.trim()) return detail
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (item && typeof item === 'object' && 'msg' in item) return String((item as { msg: unknown }).msg)
        return String(item)
      })
      .join(' ')
  }
  if (!error.response) return 'Sunucuya ulaşılamadı. API adresini ve Docker servislerini kontrol edin.'
  return fallback
}

export default api
