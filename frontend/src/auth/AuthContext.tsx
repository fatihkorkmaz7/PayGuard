import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api/client'

export type User = {
  id: number
  company_id: number
  dealer_id: number | null
  email: string
  role: string
}

type AuthContextValue = {
  user: User | null
  token: string | null
  loading: boolean
  verifyCompany: (companyCode: string, companyPasscode: string) => Promise<{ company_code: string; company_name: string }>
  login: (companyCode: string, companyPasscode: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const IDLE_TIMEOUT_MS = 30 * 60 * 1000 // 30 dakika hareketsizlikte otomatik çıkış

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    localStorage.removeItem('payguard_token')
    return sessionStorage.getItem('payguard_token')
  })
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const logout = () => {
    sessionStorage.removeItem('payguard_token')
    localStorage.removeItem('payguard_token')
    setToken(null)
    setUser(null)
  }

  useEffect(() => {
    const init = async () => {
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const res = await api.get('/auth/me')
        setUser(res.data)
      } catch {
        sessionStorage.removeItem('payguard_token')
        setToken(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [token])

  // Hareketsizlik durumunda otomatik oturum sonlandırma (kurumsal tarayıcı güvenliği)
  useEffect(() => {
    if (!token) return
    let timer = window.setTimeout(logout, IDLE_TIMEOUT_MS)
    const resetTimer = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(logout, IDLE_TIMEOUT_MS)
    }
    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }))
    return () => {
      window.clearTimeout(timer)
      events.forEach((ev) => window.removeEventListener(ev, resetTimer))
    }
  }, [token])

  const verifyCompany = async (companyCode: string, companyPasscode: string) => {
    const res = await api.post('/auth/verify-company', {
      company_code: companyCode,
      company_passcode: companyPasscode,
    })
    return {
      company_code: res.data.company_code as string,
      company_name: res.data.company_name as string,
    }
  }

  const login = async (companyCode: string, companyPasscode: string, email: string, password: string) => {
    const res = await api.post('/auth/login', {
      company_code: companyCode,
      company_passcode: companyPasscode,
      email,
      password,
    })
    const nextToken = res.data.access_token as string
    sessionStorage.setItem('payguard_token', nextToken)
    setToken(nextToken)
    const me = await api.get('/auth/me', { headers: { Authorization: `Bearer ${nextToken}` } })
    setUser(me.data)
  }

  const value = useMemo(
    () => ({ user, token, loading, verifyCompany, login, logout }),
    [user, token, loading]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
