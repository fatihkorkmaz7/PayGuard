import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import DealersPage from './pages/DealersPage'
import DealerDetailPage from './pages/DealerDetailPage'
import TransferPage from './pages/TransferPage'
import RiskRulesPage from './pages/RiskRulesPage'
import ReportsPage from './pages/ReportsPage'
import ApprovalsPage from './pages/ApprovalsPage'
import AccountSecurityPage from './pages/AccountSecurityPage'
import Verify2faPage from './pages/Verify2faPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import TopupPage from './pages/TopupPage'
import CompanyCommandPage from './pages/CompanyCommandPage'
import PublicSiteLayout from './components/PublicSiteLayout'
import PlatformPage from './pages/PlatformPage'
import ProductPage from './pages/ProductPage'
import ProcessPage from './pages/ProcessPage'
import SecurityPage from './pages/SecurityPage'
import FaqPage from './pages/FaqPage'

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Yükleniyor...</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicSiteLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="platform" element={<PlatformPage />} />
        <Route path="urun" element={<ProductPage />} />
        <Route path="surec" element={<ProcessPage />} />
        <Route path="guvenlik" element={<SecurityPage />} />
        <Route path="sss" element={<FaqPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify-2fa" element={<Verify2faPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="company" element={<CompanyCommandPage />} />
        <Route path="dealers" element={<DealersPage />} />
        <Route path="dealers/:id" element={<DealerDetailPage />} />
        <Route path="transfers/new" element={<TransferPage />} />
        <Route path="transfers/approvals" element={<ApprovalsPage />} />
        <Route path="payments/top-up" element={<TopupPage />} />
        <Route path="risk-rules" element={<RiskRulesPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="account/security" element={<AccountSecurityPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
