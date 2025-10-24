import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Splash() {
  const navigate = useNavigate()
  useEffect(() => {
    const token = localStorage.getItem('token')
    const t = setTimeout(() => {
      navigate(token ? '/app' : '/login')
    }, 2000)
    return () => clearTimeout(t)
  }, [navigate])
  
  return (
    <div className="min-h-screen flex items-center justify-center ceg-gradient-bg text-white">
      <div className="text-center space-y-8 animate-fade-in">
        <div className="space-y-4">
          <div className="text-6xl font-bold tracking-wide">CEG Connect</div>
          <div className="text-xl opacity-90 font-light">Connect. Collaborate. Celebrate.</div>
        </div>
        <div className="space-y-4">
          <div className="text-sm opacity-75">Verified Campus Network</div>
          <button 
            className="btn-primary text-lg px-8 py-4" 
            onClick={() => navigate('/login')}
          >
            Get Started
          </button>
        </div>
        <div className="flex justify-center space-x-2 mt-8">
          <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
        </div>
      </div>
    </div>
  )
}


