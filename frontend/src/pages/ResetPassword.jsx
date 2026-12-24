import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'
import { AuthButton, AuthCard, AuthField } from '../components/AuthCard'
import { api, errorMessage } from '../lib/api'

const ResetPassword = () => {
  const navigate = useNavigate()
  const [codeSent, setCodeSent] = useState(false)
  const [isBusy, setIsBusy] = useState(false)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsBusy(true)
    try {
      if (codeSent) {
        const { data } = await api.post('/api/auth/reset-password', { email, otp, newPassword })
        toast.success(data.message)
        navigate('/login')
        return
      }
      const { data } = await api.post('/api/auth/send-pass-reset-otp', { email })
      toast.info(data.message)
      setCodeSent(true)
    } catch (error) {
      toast.error(errorMessage(error, 'Could not reach the server. Please try again.'))
    }
    setIsBusy(false)
  }

  return (
    <AuthCard
      title="Reset Password"
      subtitle={codeSent ? 'Enter the 6-digit code from your email' : "We'll email you a reset code"}
    >
      <form onSubmit={handleSubmit}>
        <AuthField
          icon={assets.mail_icon}
          label="Email"
          type="email"
          autoComplete="email"
          readOnly={codeSent}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {codeSent && (
          <>
            <AuthField
              icon={assets.lock_icon}
              label="6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <AuthField
              icon={assets.lock_icon}
              label="New password (8+ characters)"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </>
        )}
        <AuthButton isBusy={isBusy}>{codeSent ? 'Reset password' : 'Send code'}</AuthButton>
      </form>
      <Link to="/login" className="block text-center text-white underline hover:text-blue-200">
        Back to login
      </Link>
    </AuthCard>
  )
}

export default ResetPassword
