import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { request } from '../lib/api'

export default function Login() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  async function sendOtp() {
    if (!email) {
      setMessage('Please enter your email address')
      return
    }
    
    setLoading(true)
    setMessage('')
    try {
      const res = await request('/api/auth/request-otp', { method: 'POST', body: JSON.stringify({ email }) })
      setCode(res.code)
      setMessage(res.message || 'OTP sent to your email')
      localStorage.setItem('login_email', email)
      navigate('/otp')
    } catch (e: any) {
      setMessage(e.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-cegBg">
      <div className="card p-8 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="text-3xl font-bold ceg-text-gradient">Welcome Back</div>
          <div className="text-textSecondary">Enter your email to continue</div>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">Email Address</label>
            <input 
              className="w-full border border-gray-300 rounded-ceg-button px-4 py-3 focus:ring-2 focus:ring-cegPrimary focus:border-transparent outline-none transition-all" 
              placeholder="your@email.com" 
              type="email"
              value={email} 
              onChange={e=>setEmail(e.target.value)} 
            />
          </div>
          
          {message && (
            <div className={`text-sm p-3 rounded-ceg-button ${
              message.includes('sent') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              {message}
            </div>
          )}
          
          <button 
            disabled={loading} 
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed" 
            onClick={sendOtp}
          >
            {loading ? 'Sending...' : 'Send OTP'}
          </button>
          
          {code && (
            <div className="text-xs text-textSecondary bg-gray-50 p-3 rounded-ceg-button">
              <strong>Development Mode:</strong> OTP is {code}
            </div>
          )}
        </div>
        
        <div className="text-center text-sm text-textSecondary">
          By continuing, you agree to our Terms of Service
        </div>
      </div>
    </div>
  )
}


