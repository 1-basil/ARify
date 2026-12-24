import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { AppContext } from './AppContext'

export const AppContextProvider = ({ children }) => {
  const [userData, setUserData] = useState(null)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [cartCount, setCartCount] = useState(0)

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/api/user/userdata')
      setUserData(data.userData)
    } catch {
      setUserData(null)
    }
  }, [])

  // Restore the session after a page refresh.
  useEffect(() => {
    let active = true
    api
      .get('/api/user/userdata')
      .then(({ data }) => active && setUserData(data.userData))
      .catch(() => {})
      .finally(() => active && setIsCheckingSession(false))
    return () => {
      active = false
    }
  }, [])

  const logout = useCallback(async () => {
    await api.post('/api/auth/logout')
    setUserData(null)
  }, [])

  const addToCart = useCallback(() => setCartCount((count) => count + 1), [])

  const value = useMemo(
    () => ({ userData, isCheckingSession, refreshUser, logout, cartCount, addToCart }),
    [userData, isCheckingSession, refreshUser, logout, cartCount, addToCart],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
