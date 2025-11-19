import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Assets from './pages/Assets'
import AssetDetail from './pages/AssetDetail'
import AssetForm from './pages/AssetForm'
import JobCards from './pages/JobCards'
import JobCardDetail from './pages/JobCardDetail'
import JobCardForm from './pages/JobCardForm'
import Maintenance from './pages/Maintenance'
import Parts from './pages/Parts'
import Workshops from './pages/Workshops'
import AuditLogs from './pages/AuditLogs'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="text-lg">Loading...</div>
    </div>
  }
  
  return user ? children : <Navigate to="/login" />
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="assets" element={<Assets />} />
            <Route path="assets/new" element={<AssetForm />} />
            <Route path="assets/:id" element={<AssetDetail />} />
            <Route path="assets/:id/edit" element={<AssetForm />} />
            <Route path="job-cards" element={<JobCards />} />
            <Route path="job-cards/new" element={<JobCardForm />} />
            <Route path="job-cards/:id" element={<JobCardDetail />} />
            <Route path="maintenance" element={<Maintenance />} />
            <Route path="parts" element={<Parts />} />
            <Route path="workshops" element={<Workshops />} />
            <Route path="audit" element={<AuditLogs />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App

