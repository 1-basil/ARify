import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { userData, isCheckingSession } = useApp()
  const { pathname } = useLocation()

  if (isCheckingSession) {
    return <p className="min-h-screen flex items-center justify-center text-gray-600">Checking your session...</p>
  }
  if (!userData) return <Navigate to="/login" replace state={{ from: pathname }} />
  if (adminOnly && !userData.isAdmin) return <Navigate to="/product-explore" replace />
  return children
}

export default ProtectedRoute
