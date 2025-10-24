import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { request } from '../lib/api'

export default function OTP() {
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()
  const email = localStorage.getItem('login_email') || ''

  async function verify() {
    if (!otp || otp.length !== 6) {
      setMessage('Please enter a valid 6-digit OTP')
      return
    }
    
    setLoading(true)
    setMessage('')
    try {
      const res = await request('/api/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, code: otp }) })
      localStorage.setItem('token', res.token)
      navigate('/setup')
    } catch (e: any) {
      setMessage(e.message || 'Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-cegBg">
      <div className="card p-8 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="text-3xl font-bold ceg-text-gradient">Verify Your Email</div>
          <div className="text-textSecondary">We sent a 6-digit code to</div>
          <div className="text-cegPrimary font-medium">{email}</div>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Enter OTP</label>
            <input 
              className="w-full border border-gray-300 rounded-ceg-button px-4 py-3 text-center text-2xl tracking-widest focus:ring-2 focus:ring-cegPrimary focus:border-transparent outline-none transition-all" 
              placeholder="000000" 
              type="text"
              maxLength={6}
              value={otp} 
              onChange={e=>setOtp(e.target.value.replace(/\D/g, ''))} 
            />
          </div>
          
          {message && (
            <div className="text-sm p-3 rounded-ceg-button bg-red-50 text-red-700">
              {message}
            </div>
          )}
          
          <button 
            disabled={loading || otp.length !== 6} 
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed" 
            onClick={verify}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
          
          <div className="text-center">
            <button 
              className="text-sm text-cegPrimary hover:underline"
              onClick={() => navigate('/login')}
            >
              Change email address
            </button>
          </div>
        </div>
        
        <div className="text-center text-xs text-textSecondary">
          Didn't receive the code? Check your spam folder or request a new one.
        </div>
      </div>
    </div>
  )
}


