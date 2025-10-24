import { Route, Routes, Navigate } from 'react-router-dom'
import Splash from './screens/Splash'
import Login from './screens/Login'
import OTP from './screens/OTP'
import ProfileSetup from './screens/ProfileSetup'
import Dashboard from './screens/Dashboard'

function RequireAuth({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Login />} />
      <Route path="/otp" element={<OTP />} />
      <Route path="/setup" element={<RequireAuth><ProfileSetup /></RequireAuth>} />
      <Route path="/app/*" element={<RequireAuth><Dashboard /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}


