
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../contexts/AuthContext'

export default function ProtectedRoute() {
  const { accessToken, isInitializing } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return <div>Загрузка...</div>
  }

  if (!accessToken) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return <Outlet />
}
