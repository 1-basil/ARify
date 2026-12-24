import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'
import { AuthButton, AuthCard, AuthField } from '../components/AuthCard'
import { useApp } from '../context/AppContext'
import { api, errorMessage } from '../lib/api'

const Login = () => {
  const { refreshUser } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [isSignup, setIsSignup] = useState(false)
  const [isBusy, setIsBusy] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsBusy(true)
    try {
      const { data } = isSignup
        ? await api.post('/api/auth/signup', { username, email, password })
        : await api.post('/api/auth/login', { email, password })
      await refreshUser()
      toast.success(data.message)
      navigate(location.state?.from ?? '/product-explore', { replace: true })
    } catch (error) {
      toast.error(errorMessage(error, 'Could not reach the server. Please try again.'))
      setIsBusy(false)
    }
  }

  return (
    <AuthCard
      title={isSignup ? 'Create Account' : 'Login'}
      subtitle={isSignup ? 'Register your account here' : 'Login to your account'}
    >
      <form onSubmit={handleSubmit}>
        {isSignup && (
          <AuthField
            icon={assets.person_icon}
            label="Username"
            autoComplete="username"
            maxLength={60}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        )}
        <AuthField
          icon={assets.mail_icon}
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <AuthField
          icon={assets.lock_icon}
          label={isSignup ? 'Password (8+ characters)' : 'Password'}
          type="password"
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          minLength={isSignup ? 8 : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {!isSignup && (
          <Link to="/reset-password" className="block pl-3 mb-4 text-white hover:text-blue-200 transition-colors">
            Forgot Password?
          </Link>
        )}
        <AuthButton isBusy={isBusy}>{isSignup ? 'Register' : 'Login'}</AuthButton>
      </form>
      <p className="text-center text-gray-200">
        {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button
          type="button"
          onClick={() => setIsSignup(!isSignup)}
          className="text-white font-semibold cursor-pointer underline hover:text-blue-200"
        >
          {isSignup ? 'Login here' : 'Sign Up'}
        </button>
      </p>
    </AuthCard>
  )
}

export default Login
