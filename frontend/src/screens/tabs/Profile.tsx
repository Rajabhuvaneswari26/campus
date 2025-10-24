import { useEffect, useState } from 'react'
import { request } from '../../lib/api'
import { useNavigate } from 'react-router-dom'

type User = { name: string; regNo: string; dept: string; year: number; photoUrl?: string }

export default function Profile() {
  const [user, setUser] = useState<User | null>(null)
  const navigate = useNavigate()
  useEffect(() => { request('/api/me').then(setUser) }, [])
  function logout() {
    localStorage.removeItem('token');
    navigate('/login')
  }
  return (
    <div className="space-y-4">
      {user && (
        <div className="card p-4 flex items-center gap-4">
          <img src={user.photoUrl || 'https://via.placeholder.com/80'} className="h-20 w-20 rounded-full object-cover" />
          <div>
            <div className="text-xl font-semibold">{user.name}</div>
            <div className="text-sm text-gray-600">{user.regNo} • {user.dept} • {user.year} year</div>
          </div>
        </div>
      )}
      <div className="card p-4 space-y-2">
        <button className="w-full btn-primary" onClick={()=>navigate('/setup')}>✏️ Edit Profile</button>
        <button className="w-full border rounded px-4 py-2" onClick={logout}>🚪 Logout</button>
      </div>
    </div>
  )
}


