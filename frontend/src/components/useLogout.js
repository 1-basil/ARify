import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useApp } from '../context/AppContext'
import { errorMessage } from '../lib/api'

export const useLogout = () => {
  const { logout } = useApp()
  const navigate = useNavigate()

  return async () => {
    try {
      await logout()
      toast.success('Logged out successfully')
      navigate('/')
    } catch (error) {
      toast.error(errorMessage(error, 'Logout failed. Try again.'))
    }
  }
}
